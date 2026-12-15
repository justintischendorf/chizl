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
