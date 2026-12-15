// 本机编辑器公式预览：只解释 $...$ 和 $$...$$，普通文本一律作为文本节点。
window.editorPreview = function (host, text) {
  host.replaceChildren();
  text = String(text || '');
  const re = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let at = 0, match, errors = 0;
  while ((match = re.exec(text))) {
    host.appendChild(document.createTextNode(text.slice(at, match.index)));
    const display = match[1] !== undefined, span = document.createElement(display ? 'div' : 'span');
    try { window.katex.render(match[display ? 1 : 2], span, {displayMode:display, throwOnError:true, trust:false}); }
    catch (e) { errors++; span.className='preview-error'; span.textContent=match[0]+'（公式无法解析）'; }
    host.appendChild(span); at = re.lastIndex;
  }
  host.appendChild(document.createTextNode(text.slice(at)));
  return errors;
};
