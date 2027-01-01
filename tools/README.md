# 开发工具

按[工程与验收](../docs/ENGINEERING.md)选择构建、内容审查和浏览器检查命令。脚本入口见 [package.json](../package.json)。

排查公式显示时运行 `npm run check:render`。检查生产渲染后的错误节点和散文中的残留命令。KaTeX 的 MathML 注释会保留原始 TeX，不能直接用整页文本判断是否渲染成功。
