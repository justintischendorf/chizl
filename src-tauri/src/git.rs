use std::path::Path;
use std::process::Command;

pub(crate) fn git(dir: &Path, args: &[&str]) -> Result<String, String> {
    git_raw(dir, args).map(|out| out.trim().to_string())
}

pub(crate) fn git_raw(dir: &Path, args: &[&str]) -> Result<String, String> {
    run(dir, args, &[0])
}

pub(crate) fn git_diff_raw(dir: &Path, args: &[&str]) -> Result<String, String> {
    run(dir, args, &[0, 1])
}

fn run(dir: &Path, args: &[&str], ok_codes: &[i32]) -> Result<String, String> {
    let mut cmd = Command::new("git");
    cmd.args(args)
        .current_dir(dir)
        .env("GIT_TERMINAL_PROMPT", "0")
        .env("GIT_EDITOR", "true")
        .env("GIT_OPTIONAL_LOCKS", "0");

    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        cmd.creation_flags(CREATE_NO_WINDOW);
    }

    let out = cmd.output().map_err(|e| format!("git not found: {e}"))?;
    if out
        .status
        .code()
        .is_some_and(|code| ok_codes.contains(&code))
    {
        Ok(String::from_utf8_lossy(&out.stdout).into_owned())
    } else {
        let stderr = String::from_utf8_lossy(&out.stderr).trim().to_string();
        if stderr.is_empty() {
            Err(String::from_utf8_lossy(&out.stdout).trim().to_string())
        } else {
            Err(stderr)
        }
    }
}
