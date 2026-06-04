#targetengine main

if (app.documents.length > 0) {
    var doc = app.activeDocument;
    function activeDocumentFontList(doc) {
        var fonts = [];
        // ========================
        // 1. 收集文档中所有字体
        // ========================
        for (var i = 0; i < doc.textFrames.length; i++) {
            try {
                var textFrame = doc.textFrames[i];
                // 跳过空文本和空白内容
                if (textFrame.contents.replace(/\s/g, "") === "") continue;

                var textRange = textFrame.textRange;
                var font = textRange.characterAttributes.textFont;
                if (font && font.name) fonts.push(font.name);
            } catch (e) { /* 忽略转曲文本等异常 */ }
        }

        // ========================
        // 2. 去重并排序字体列表
        // ========================
        var temp = {};
        for (var k = 0; k < fonts.length; k++) temp[fonts[k]] = 1;
        var uniqueFonts = [];
        for (var key in temp) uniqueFonts.push(key);
        uniqueFonts.sort(function (a, b) {
            return a.localeCompare(b); // 字母顺序排序
        });
        return uniqueFonts;
    }
    var FontList = activeDocumentFontList(doc);
    // ========================
    // 3. 创建实时选择界面
    // ========================
    var win = new Window("palette", "字体选择器");
    win.alignChildren = ['fill', ''];
    //win.orientation = "column";
    //win.preferredSize = [320, 400];

    // 字体列表框
    var listbox = win.add("listbox", undefined, FontList, {
        multiselect: false,
        scrolling: true
    });
    listbox.preferredSize = [300, 350]; // 可滚动区域
    listbox.selection = 0; // 默认选中第一项

    // 状态栏显示当前选择
    win.add("statictext", undefined, "已选择字体：");
    var statusBar = win.add("edittext", undefined, FontList[0]);
    //statusBar.alignment = 'left';
    //statusBar.characters = 30;

    // ========================
    // 4. 实时选择逻辑
    // ========================
    listbox.onChange = function () {
        try {
            for (var i = 0; i < listbox.children.length; i++) {
                if (listbox.children[i].selected) {
                    var targetFont = FontList[i];
                }
            }
            var code =
                'var doc = app.activeDocument;\n' +
                // 执行选择操作
                'var selections = [];\n' +
                'for (var j = 0; j < doc.textFrames.length; j++) {\n' +
                '    try {\n' +
                '        var textRange = doc.textFrames[j].textRange;\n' +
                '        if (textRange.characterAttributes.textFont.name === "' + targetFont + '") {\n' +
                '            selections.push(textRange);\n' +
                '        }\n' +
                '    } catch (e) { /* 忽略错误 */ }\n' +
                '}\n' +
                'app.selection = selections;\n';

            // 发送代码到 Illustrator
            buildMsg(code);

            // 更新状态栏
            statusBar.text = targetFont;


        } catch (e) {
            statusBar.text = "选择错误：" + e.toString();
        }
    };

    // ========================
    // 5. 关闭按钮
    // ========================
    var btnGroup = win.add("group");
    btnGroup.alignment = "right";
    var refreshBtn = btnGroup.add("button", undefined, "刷新");
    var closeBtn = btnGroup.add("button", undefined, "关闭");
    refreshBtn.onClick = function () {
        FontList = activeDocumentFontList(doc);
        alert(FontList);
        listbox.removeAll();
        for (var i = 0; i < FontList.length; i++) {
            listbox.add("item", FontList[i]);
        }
    };
    closeBtn.onClick = function () {
        win.close();
    };

    // ========================
    // 初始选中项处理
    // ========================
    if (FontList.length > 0) {
        listbox.selection = 0; // 触发初始选择
    } else {
        statusBar.text = "文档中未找到文本字体";
        listbox.enabled = false;
    }

    // 通过BridgeTalk发送消息
    function buildMsg(code) {
        try {
            // 获取当前 Illustrator 版本
            var aiVersion = app.version.split('.')[0];
            var bt = new BridgeTalk;
            bt.target = "illustrator-" + aiVersion;
            bt.body = code;
            bt.send();
        } catch (e) {
            alert("发送消息时出错: " + e.message);
        }
    }

    win.show();
}