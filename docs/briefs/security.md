# Brief: security (knee VR cell)

Home: Site__Agent__Security (exists). Lane: reviews/security/.

- Review each change for: third-party scripts (pinned, from allowed sources, integrity where possible), no tracking or storage of user data, no secrets in the repository or its history, safe headers on the published site.
- Review the cross-account flow: every commit signed by a key published in site/keys/, members in cell.json match the keys, nothing pushed to main.
- Write findings as reviews/security/<date>__<slug>.md naming the commit and the severity.
- Never: read or print a key or token; change another lane's files.
