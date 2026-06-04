#target illustrator
var doc = app.activeDocument;
var fonts = [];

// 收集所有字体（兼容旧版API）
for (var i = 0; i < doc.textFrames.length; i++) {
    var textFrame = doc.textFrames[i];
    try {
        // 跳过空文本框架
        if (textFrame.contents.replace(/\s/g, "") === "") continue;
        var textRange = textFrame.textRange;
        var font = textRange.characterAttributes.textFont;
        if (font && font.name) fonts.push(font.name);
    } catch (e) {
        // 忽略转曲文本等异常
    }
}

// 手动去重（替代 Set）
var uniqueFonts = [];
for (var k = 0; k < fonts.length; k++) {
    var fontName = fonts[k];
    var isUnique = true;
    for (var m = 0; m < uniqueFonts.length; m++) {
        if (uniqueFonts[m] === fontName) {
            isUnique = false;
            break;
        }
    }
    if (isUnique) uniqueFonts.push(fontName);
}

// 创建用户界面
var window = new Window("dialog", "选择字体");
var dropdown = window.add("dropdownlist", undefined, uniqueFonts);
dropdown.selection = 0;
window.add("button", undefined, "确认").onClick = function() {
    var targetFont = dropdown.selection.text;
    var selections = [];
    for (var j = 0; j < doc.textFrames.length; j++) {
        var textFrame = doc.textFrames[j];
        try {
            var textRange = textFrame.textRange;
            if (textRange.characterAttributes.textFont.name === targetFont) {
                selections.push(textRange);
            }
        } catch (e) {
            // 跳过无法处理的文本
        }
    }
    app.selection = selections;
    window.close();
};
window.show();