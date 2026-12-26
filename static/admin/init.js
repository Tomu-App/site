CMS.init({
  config: {
    load_config_file: false,
    backend: {
      name: "github",
      repo: "Tomu-App/site",
      branch: "main",
      auth_methods: ["token"], // no OAuth: see "Dev-Log-Editor" in README.md
    },
    site_url: "https://tomu.foo",
    display_url: "https://tomu.foo/devlog",
    media_folder: "static/media/devlog", // required by the CMS; posts have no image field
    public_folder: "/media/devlog",
    slug: { encoding: "ascii", clean_accents: true },
    i18n: { structure: "multiple_files", locales: ["de", "en"], default_locale: "de" },
    collections: [
      {
        name: "devlog",
        label: "Dev log",
        label_singular: "Entry",
        folder: "devlog",
        extension: "md",
        format: "frontmatter",
        create: true,
        i18n: true,
        slug: "{{year}}-{{month}}-{{day}}-{{slug}}",
        sortable_fields: ["date", "title"],
        fields: [
          { name: "title", label: "Title", widget: "string", i18n: true },
          {
            name: "date",
            label: "Date",
            widget: "datetime",
            format: "YYYY-MM-DDTHH:mm:ssZ",
            default: "{{now}}",
            i18n: "duplicate",
          },
          { name: "draft", label: "Draft", widget: "boolean", default: true, i18n: "duplicate" },
          {
            name: "body",
            label: "Body",
            widget: "markdown",
            i18n: true,
            editor_components: ["code-block"], // leaves out images, the dev log has none
          },
        ],
      },
    ],
  },
});
