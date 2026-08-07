export function printHTML(title: string, bodyHTML: string) {
  const win = window.open("", "_blank", "width=900,height=700")
  if (!win) return
  win.document.write(`
    <html>
      <head>
        <title>${title.replace(/<[^>]*>/g, "")}</title>
        <style>
          body { font-family: Arial, sans-serif; font-size: 12px; padding: 24px; color: #111; }
          h1 { font-size: 18px; margin: 0 0 4px; }
          .subtitle { color: #555; margin-bottom: 16px; }
          table { width: 100%; border-collapse: collapse; margin-top: 12px; }
          th { text-align: left; border-bottom: 2px solid #111; padding: 6px 8px; font-size: 11px; text-transform: uppercase; }
          td { border-bottom: 1px solid #ddd; padding: 6px 8px; }
          tfoot td { border-top: 2px solid #111; font-weight: bold; }
          .num { text-align: right; }
          .summary { display: flex; justify-content: space-between; max-width: 420px; margin-left: auto; margin-top: 16px; font-size: 13px; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        <div class="subtitle">${new Date().toLocaleString("id-ID")}</div>
        ${bodyHTML}
        <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 250); }</script>
      </body>
    </html>
  `)
  win.document.close()
  win.focus()
}
