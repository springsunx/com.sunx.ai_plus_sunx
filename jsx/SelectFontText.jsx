#target illustrator

var doc = app.activeDocument;
var fonts = [];

// ==============================
// 1. 收集文档中所有字体名称
// ==============================
for (var i = 0; i < doc.textFrames.length; i++) {
    var textFrame = doc.textFrames[i];
    try {
        // 跳过空文本框架（仅包含空白字符）
        if (textFrame.contents.replace(/\s/g, "") === "") continue;
        
        var textRange = textFrame.textRange;
        var font = textRange.characterAttributes.textFont;
        
        // 有效字体名称检查
        if (font && font.name) {
            fonts.push(font.name);
        }
    } catch (e) {
        // 处理转曲文本等异常情况
        // $.writeln("跳过无法处理的文本框架：" + e);
    }
}

// ==============================
// 2. 高性能去重（对象键名法）
// ==============================
var temp = {}; // 临时对象存储唯一键
for (var k = 0; k < fonts.length; k++) {
    temp[fonts[k]] = 1; // 键名自动去重
}

var uniqueFonts = [];
for (var key in temp) {
    uniqueFonts.push(key);
}

// ==============================
// 3. 创建交互式选择界面
// ==============================
var window = new Window("dialog", "选择字体");
window.orientation = "column";

// 字体下拉列表
var dropdown = window.add("dropdownlist", undefined, uniqueFonts);
dropdown.preferredSize.width = 200;
dropdown.selection = 0;

// 确认按钮
var confirmBtn = window.add("button", undefined, "选择文本");
confirmBtn.onClick = function() {
    var targetFont = dropdown.selection.text;
    var selections = [];
    
    // ==============================
    // 4. 选择匹配字体的文本范围
    // ==============================
    for (var j = 0; j < doc.textFrames.length; j++) {
        var textFrame = doc.textFrames[j];
        try {
            var textRange = textFrame.textRange;
            if (textRange.characterAttributes.textFont.name === targetFont) {
                selections.push(textRange);
            }
        } catch (e) {
            // 跳过无法处理的文本对象
            // $.writeln("文本处理错误：" + e);
        }
    }
    
    app.selection = selections; // 应用选择
    window.close();
};

window.show();