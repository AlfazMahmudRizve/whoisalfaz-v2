# Free audit embed: whoisalfaz -> fasttools
Live: https://fasttools.me/website-audit-tool iframe https://whoisalfaz.me/audit/embed/
whoisalfaz: app/audit/embed/ bare route, CSP frame-ancestors https://fasttools.me only, noindex, height postMessage {type:audit-embed-height,height} to fasttools origin. /audit/ stays SAMEORIGIN.
fasttools files: src/app/(en)/website-audit-tool/page.tsx, src/components/tools/website-audit/AuditEmbedShell.tsx (origin check, clamp 400-10000, 720 min, 8s fallback), public/_headers frame-src https://whoisalfaz.me, linking files listed in PR34.
Merge-a-tool checklist: bare embed route on source, frame-ancestors host only, host CSP frame-src source, iframe+height sync origin-checked, fallback link, self-canonical compete/no canonical cross, disclose server execution, share/email source domain, QA headers live.
