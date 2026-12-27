#[derive(serde::Deserialize)]
#[serde(rename_all = "lowercase")]
pub(crate) enum GitIgnoreOption {
    None,
    Node,
    Python,
    Java,
    Csharp,
    C,
    Cpp,
    Go,
    Rust,
    Swift,
    Ruby,
}

#[derive(serde::Deserialize)]
#[serde(rename_all = "lowercase")]
pub(crate) enum LicenseOption {
    None,
    Mit,
    Apache,
    Gpl,
}

#[derive(serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct Branch {
    pub(crate) name: String,
    pub(crate) upstream: Option<String>,
    pub(crate) ahead: u32,
    pub(crate) behind: u32,
}

#[derive(serde::Serialize, serde::Deserialize)]
pub(crate) struct ChangedFile {
    pub(crate) path: String,
    pub(crate) status: String,
}

#[derive(serde::Serialize)]
pub(crate) struct StashedFile {
    pub(crate) path: String,
    pub(crate) status: String,
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct FileDiff {
    pub(crate) binary: bool,
    pub(crate) content: String,
    pub(crate) statuses: Vec<DiffLineStatus>,
}

#[derive(serde::Serialize, Clone, Copy, Debug, PartialEq)]
#[serde(rename_all = "lowercase")]
pub(crate) enum DiffLineStatus {
    Default,
    Added,
    Deleted,
    Modified,
}

#[derive(serde::Serialize)]
pub(crate) struct Profile {
    pub(crate) name: String,
    pub(crate) email: String,
}
