use crate::git::{git, git_diff_raw, git_raw};
use crate::models::{Branch, ChangedFile, DiffLineStatus, FileDiff, StashedFile};
use std::path::Path;

#[tauri::command]
pub async fn get_repository_branches(path: String) -> Result<Vec<String>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        let locals = git(
            dir,
            &["for-each-ref", "--format=%(refname:lstrip=2)", "refs/heads"],
        )?;
        let remotes = git(
            dir,
            &[
                "for-each-ref",
                "--format=%(refname:lstrip=3)",
                "refs/remotes",
            ],
        )?;

        let mut names: Vec<String> = locals
            .lines()
            .chain(remotes.lines())
            .filter(|name| !name.is_empty() && *name != "HEAD")
            .map(str::to_string)
            .collect();
        names.sort();
        names.dedup();

        Ok(names)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn switch_current_branch(path: String, branch: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        git(dir, &["switch", &branch])
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn create_new_branch(path: String, name: String, base: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        let local = format!("refs/heads/{base}");
        let start = if git(dir, &["rev-parse", "-q", "--verify", &local]).is_ok() {
            local
        } else {
            format!("refs/remotes/origin/{base}")
        };
        git(dir, &["checkout", "-b", &name, "--no-track", &start])
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn get_current_branch(path: String) -> Result<Option<Branch>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        let name = git(dir, &["branch", "--show-current"])?;
        if name.is_empty() {
            return Ok(None);
        }

        let out = git(
            dir,
            &[
                "for-each-ref",
                "--format=%(upstream:short)\t%(upstream:track,nobracket)",
                &format!("refs/heads/{name}"),
            ],
        )?;
        let mut fields = out.splitn(2, '\t');
        let upstream = fields.next().unwrap_or("");
        let track = fields.next().unwrap_or("");
        let mut ahead = 0;
        let mut behind = 0;
        for part in track.split(", ") {
            if let Some(n) = part.strip_prefix("ahead ") {
                ahead = n.parse().unwrap_or(0);
            } else if let Some(n) = part.strip_prefix("behind ") {
                behind = n.parse().unwrap_or(0);
            }
        }

        Ok(Some(Branch {
            name,
            upstream: (!upstream.is_empty() && track != "gone").then(|| upstream.to_string()),
            ahead,
            behind,
        }))
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn publish_branch(path: String, branch: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        git(dir, &["push", "-u", "origin", &branch])
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn commit_changes(
    path: String,
    to_be_committed: Vec<ChangedFile>,
    title: String,
    description: String,
) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        let has_ref = |name: &str| git(dir, &["rev-parse", "-q", "--verify", name]).is_ok();
        let has_git_path = |name: &str| {
            git(dir, &["rev-parse", "--git-path", name]).is_ok_and(|path| dir.join(path).exists())
        };
        let get_conflicts = || git(dir, &["diff", "--name-only", "--diff-filter=U"]);

        let is_merging = has_ref("MERGE_HEAD");
        let is_picking = has_ref("CHERRY_PICK_HEAD");
        let is_reverting = has_ref("REVERT_HEAD");
        let is_applying = has_git_path("rebase-apply/rebasing");
        let is_rebasing = !is_picking
            && !is_reverting
            && has_git_path("rebase-merge")
            && !has_git_path("rebase-merge/amend")
            && (is_merging || has_git_path("rebase-merge/stopped-sha"));
        let is_in_progress = is_merging || is_picking || is_reverting || is_applying || is_rebasing;

        if is_in_progress || !get_conflicts()?.is_empty() {
            if let Err(e) = git(dir, &["diff", "--check", "HEAD"])
                && e.contains("leftover conflict marker")
            {
                return Err(format!("Resolve all conflicts first:\n{e}"));
            }

            let mut stage = vec!["update-index", "--add", "--remove", "--"];
            stage.extend(to_be_committed.iter().map(|file| file.path.as_str()));
            git(dir, &stage)?;
        }

        if is_in_progress {
            if is_rebasing || is_applying {
                let unstaged = git(dir, &["diff", "--name-only"])?;
                if !unstaged.is_empty() {
                    return Err(format!(
                        "Select all changed files to continue the rebase:\n{unstaged}"
                    ));
                }
            }

            let has_staged = !git(dir, &["diff", "--cached", "--name-only"])?.is_empty();
            if is_merging || has_staged {
                let mut args = vec!["commit", "-m", &title, "-m", &description];
                let author;
                let date;
                if is_applying || (is_rebasing && !is_merging) {
                    let show = |format: &str| git(dir, &["show", "-s", format, "REBASE_HEAD"]);
                    author = format!("--author={}", show("--format=%an <%ae>")?);
                    date = format!("--date={}", show("--format=%aI")?);
                    args.extend([author.as_str(), date.as_str()]);
                }
                git(dir, &args)?;
            }

            let sequence = if is_reverting {
                "revert"
            } else {
                "cherry-pick"
            };
            let result = if is_rebasing {
                git(dir, &["rebase", "--continue"])
            } else if is_applying {
                git(dir, &["rebase", "--skip"])
            } else if (is_picking || is_reverting) && !has_staged {
                git(dir, &[sequence, "--skip"])
            } else if has_git_path("sequencer") {
                git(dir, &[sequence, "--continue"])
            } else {
                Ok(String::new())
            };

            let conflicts = get_conflicts()?;
            return if conflicts.is_empty() {
                result
            } else {
                Ok(conflicts)
            };
        }

        let mut args = vec![
            "--literal-pathspecs",
            "commit",
            "-m",
            &title,
            "-m",
            &description,
            "--only",
            "--",
        ];

        for file in &to_be_committed {
            if file.status == "??" {
                git(dir, &["--literal-pathspecs", "add", "--", &file.path])?;
            }
            args.push(&file.path);
        }

        git(dir, &args)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn get_changed_files(path: String) -> Result<Vec<ChangedFile>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        let out = git_raw(
            dir,
            &["status", "--porcelain", "-z", "-uall", "--no-renames"],
        )?;

        Ok(out
            .split('\0')
            .filter(|entry| !entry.is_empty())
            .map(|entry| ChangedFile {
                status: entry[..2].trim().to_string(),
                path: entry[3..].to_string(),
            })
            .collect())
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn pull_changes(path: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        git(dir, &["pull", "--no-rebase", "--quiet"])
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn push_changes(path: String, branch: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        git(dir, &["push", "origin", &branch])
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn switch_branch_bring_changes(path: String, branch: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        git(dir, &["switch", "--merge", &branch])?;
        git(dir, &["diff", "--name-only", "--diff-filter=U"])
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn switch_branch_leave_changes(path: String, branch: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        let latest_stash = || git(dir, &["rev-parse", "-q", "--verify", "refs/stash"]).ok();
        let before = latest_stash();
        let current = git(dir, &["branch", "--show-current"])?;
        let marker = format!(": chizl:{current}");
        let stashes = git(dir, &["stash", "list", "--format=%s"])?;
        if stashes.lines().any(|subject| subject.ends_with(&marker)) {
            return Err("There are already stashed changes on this branch".to_string());
        }

        git(
            dir,
            &[
                "stash",
                "push",
                "--include-untracked",
                "-m",
                &format!("chizl:{current}"),
            ],
        )?;
        let stashed = latest_stash() != before;

        if let Err(e) = git(dir, &["switch", &branch]) {
            if stashed {
                git(dir, &["stash", "pop", "--index"])?;
            }
            return Err(e);
        }
        Ok(String::new())
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn stash_changes(path: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        let current = git(dir, &["branch", "--show-current"])?;
        let marker = format!(": chizl:{current}");
        let stashes = git(dir, &["stash", "list", "--format=%s"])?;
        if stashes.lines().any(|subject| subject.ends_with(&marker)) {
            return Err("There are already stashed changes on this branch".to_string());
        }

        git(
            dir,
            &[
                "stash",
                "push",
                "--include-untracked",
                "-m",
                &format!("chizl:{current}"),
            ],
        )?;
        Ok(String::new())
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn get_stash(path: String, branch: String) -> Result<Vec<StashedFile>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        let marker = format!(": chizl:{branch}");
        let stashes = git(dir, &["stash", "list", "--format=%gd\t%s"])?;
        let Some((stash, _)) = stashes
            .lines()
            .filter_map(|line| line.split_once('\t'))
            .find(|(_, subject)| subject.ends_with(&marker))
        else {
            return Ok(Vec::new());
        };

        let out = git_raw(
            dir,
            &[
                "stash",
                "show",
                "--include-untracked",
                "--name-status",
                "--no-renames",
                "-z",
                stash,
            ],
        )?;
        let mut fields = out.split('\0').filter(|field| !field.is_empty());
        let mut files = Vec::new();
        while let (Some(status), Some(path)) = (fields.next(), fields.next()) {
            files.push(StashedFile {
                path: path.to_string(),
                status: status.to_string(),
            });
        }
        Ok(files)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn restore_stash(path: String, branch: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        let get_conflicts = || git(dir, &["diff", "--name-only", "--diff-filter=U"]);
        if !get_conflicts()?.is_empty() {
            return Err("Resolve all conflicts before restoring stashed changes".to_string());
        }

        let marker = format!(": chizl:{branch}");
        let stashes = git(dir, &["stash", "list", "--format=%gd\t%s"])?;
        let Some((stash, _)) = stashes
            .lines()
            .filter_map(|line| line.split_once('\t'))
            .find(|(_, subject)| subject.ends_with(&marker))
        else {
            return Err(format!("No stashed changes found for {branch}"));
        };

        if let Err(e) = git(dir, &["stash", "pop", "--index", stash]) {
            let conflicts = get_conflicts()?;
            if conflicts.is_empty() {
                return Err(e);
            }
            git(dir, &["stash", "drop", stash])?;
            return Ok(conflicts);
        }
        Ok(String::new())
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn discard_changes(path: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        if git(dir, &["rev-parse", "-q", "--verify", "HEAD"]).is_ok() {
            git(dir, &["reset", "--hard", "-q", "HEAD"])?;
        } else {
            git(
                dir,
                &["rm", "-r", "-q", "--cached", "--ignore-unmatch", "."],
            )?;
        }
        git(dir, &["clean", "-f", "-d", "-q"])?;
        Ok(String::new())
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn discard_stash(path: String, branch: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        let marker = format!(": chizl:{branch}");
        let stashes = git(dir, &["stash", "list", "--format=%gd\t%s"])?;
        let Some((stash, _)) = stashes
            .lines()
            .filter_map(|line| line.split_once('\t'))
            .find(|(_, subject)| subject.ends_with(&marker))
        else {
            return Err(format!("No stashed changes found for {branch}"));
        };

        git(dir, &["stash", "drop", "-q", stash])?;
        Ok(String::new())
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn rename_branch(path: String, branch: String, name: String) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        git(dir, &["branch", "-m", &branch, &name])
    })
    .await
    .map_err(|e| e.to_string())?
}

fn default_branch(dir: &Path) -> Option<String> {
    let head = git(
        dir,
        &["symbolic-ref", "--short", "refs/remotes/origin/HEAD"],
    )
    .ok();
    if let Some((_, name)) = head.as_deref().and_then(|head| head.split_once('/')) {
        return Some(name.to_string());
    }
    ["main", "master"]
        .into_iter()
        .find(|name| {
            git(
                dir,
                &["rev-parse", "-q", "--verify", &format!("refs/heads/{name}")],
            )
            .is_ok()
                || git(
                    dir,
                    &[
                        "rev-parse",
                        "-q",
                        "--verify",
                        &format!("refs/remotes/origin/{name}"),
                    ],
                )
                .is_ok()
        })
        .map(str::to_string)
}

#[tauri::command]
pub async fn delete_branch(
    path: String,
    branch: String,
    on_remote: bool,
) -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        let default = default_branch(dir)
            .ok_or_else(|| "Could not determine the default branch".to_string())?;
        if branch == default {
            return Err(format!(
                "{default} is the default branch and can't be deleted"
            ));
        }

        let current = git(dir, &["branch", "--show-current"])?;
        if current == branch && !git(dir, &["status", "--porcelain"])?.is_empty() {
            return Err("Commit or stash your changes before deleting this branch".to_string());
        }

        if on_remote {
            let remote = git(dir, &["config", &format!("branch.{branch}.remote")])?;
            let merge = git(dir, &["config", &format!("branch.{branch}.merge")])?;
            let remote_branch = merge.strip_prefix("refs/heads/").unwrap_or(&merge);
            git(dir, &["push", &remote, "--delete", remote_branch])?;
        }

        if current == branch {
            git(dir, &["switch", &default])?;
        }

        git(dir, &["branch", "-D", &branch])
    })
    .await
    .map_err(|e| e.to_string())?
}

const EMPTY_TREE: &str = "4b825dc642cb6eb9a060e54bf8d69288fbee4904";

#[tauri::command]
pub async fn get_file_diff(path: String, file: String) -> Result<FileDiff, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let dir = Path::new(&path);
        if !dir.is_dir() {
            return Err(format!("No repository found under {path}"));
        }

        let flags = [
            "--no-color",
            "--no-ext-diff",
            "--no-renames",
            "--unified=1000000",
        ];
        let is_tracked = git(dir, &["ls-files", "--error-unmatch", "--", &file]).is_ok();

        let raw = if is_tracked {
            let base = if git(dir, &["rev-parse", "--verify", "--quiet", "HEAD"]).is_ok() {
                "HEAD"
            } else {
                EMPTY_TREE
            };
            let mut args = vec!["diff"];
            args.extend(flags);
            args.extend([base, "--", &file]);
            git_raw(dir, &args)?
        } else {
            let mut args = vec!["diff", "--no-index"];
            args.extend(flags);
            args.extend(["--", "/dev/null", &file]);
            git_diff_raw(dir, &args)?
        };

        Ok(parse_unified_diff(&raw))
    })
    .await
    .map_err(|e| e.to_string())?
}

fn parse_unified_diff(raw: &str) -> FileDiff {
    let mut binary = false;
    let mut in_hunk = false;
    let mut lines: Vec<(DiffLineStatus, String)> = Vec::new();
    let mut deleted: Vec<String> = Vec::new();
    let mut added: Vec<String> = Vec::new();

    for line in raw.split('\n') {
        if line.starts_with("@@ ") {
            flush_changes(&mut lines, &mut deleted, &mut added);
            in_hunk = true;
            continue;
        }

        if !in_hunk {
            if line.starts_with("Binary files ") || line.starts_with("GIT binary patch") {
                binary = true;
            }
            continue;
        }

        let Some(marker) = line.chars().next() else {
            continue;
        };
        let content = line[1..].trim_end_matches('\r').to_string();

        match marker {
            '-' => deleted.push(content),
            '+' => added.push(content),
            ' ' => {
                flush_changes(&mut lines, &mut deleted, &mut added);
                lines.push((DiffLineStatus::Default, content));
            }
            _ => {}
        }
    }

    flush_changes(&mut lines, &mut deleted, &mut added);

    let (statuses, contents): (Vec<_>, Vec<_>) = lines.into_iter().unzip();
    FileDiff {
        binary,
        content: contents.join("\n"),
        statuses,
    }
}

fn flush_changes(
    lines: &mut Vec<(DiffLineStatus, String)>,
    deleted: &mut Vec<String>,
    added: &mut Vec<String>,
) {
    let modified = deleted.len().min(added.len());
    let mut deleted = deleted.drain(..);
    let mut added = added.drain(..);

    for _ in 0..modified {
        deleted.next();
        if let Some(content) = added.next() {
            lines.push((DiffLineStatus::Modified, content));
        }
    }
    lines.extend(deleted.map(|content| (DiffLineStatus::Deleted, content)));
    lines.extend(added.map(|content| (DiffLineStatus::Added, content)));
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn returns_content_with_line_statuses() {
        let raw = "diff --git a/a.txt b/a.txt\n\
                   index 1111111..2222222 100644\n\
                   --- a/a.txt\n\
                   +++ b/a.txt\n\
                   @@ -1,5 +1,5 @@\n \
                   keep\n\
                   -old\n\
                   +new\n\
                   +extra\n \
                   middle\n\
                   -gone\n \
                   tail\n\
                   \\ No newline at end of file\n";

        let diff = parse_unified_diff(raw);
        assert!(!diff.binary);
        assert_eq!(diff.content, "keep\nnew\nextra\nmiddle\ngone\ntail");
        assert_eq!(
            diff.statuses,
            vec![
                DiffLineStatus::Default,
                DiffLineStatus::Modified,
                DiffLineStatus::Added,
                DiffLineStatus::Default,
                DiffLineStatus::Deleted,
                DiffLineStatus::Default,
            ]
        );
    }

    #[test]
    fn detects_binary_files() {
        let raw = "diff --git a/img.png b/img.png\n\
                   Binary files a/img.png and b/img.png differ\n";
        let diff = parse_unified_diff(raw);
        assert!(diff.binary);
        assert!(diff.content.is_empty());
        assert!(diff.statuses.is_empty());
    }
}
