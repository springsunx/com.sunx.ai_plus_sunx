// 绘制线框
function Specify() {
    if (app.documents.length > 0) {
        var res = "palette {text: '对象标注', alignChildren: 'fill', \
            Dimension: Panel {orientation: 'column', alignChildren:'fill', \
                text: '标注尺寸', \
                name1: Group {orientation: 'row', alignChildren:'left', \
                    topdim: Checkbox {text:'上', value: 0, alignment:['left','center']}, \
                    bottomdim: Checkbox {text:'下', value: 0, alignment:['left','center']}, \
                    leftdim: Checkbox {text:'左', value: 0, alignment:['left','center']}, \
                    rightdim: Checkbox {text:'右', value: 0, alignment:['left','center']}, \
                } \
                name2: Group {orientation: 'row', alignment:'fill', \
                    ShowUnits: Checkbox {text:'显示单位', value: 1, alignment:['left','center']}, \
                    st: StaticText {text:'标注字高:', alignment:['right','center']}, \
                    DimFontSize: EditText {characters: 5, helpTip: '标注字体高度', alignment:['right','center']} \
                } \
                specify: Button {text:'标注对象', alignment:['center','center']}, \
            } \
        }";

        // 创建窗口并显示
        var win = new Window(res);

        // 设置初始值
        win.Dimension.name1.topdim.value = getPreference('TopDim', 0);
        win.Dimension.name1.bottomdim.value = getPreference('BottomDim', 0);
        win.Dimension.name1.leftdim.value = getPreference('LeftDim', 0);
        win.Dimension.name1.rightdim.value = getPreference('RightDim', 0);
        win.Dimension.name2.DimFontSize.text = getPreference('DimFontSize', 18);
        win.Dimension.specify.onClick = function () {
            savePreferences();
            var DimFontSize = win.Dimension.name2.DimFontSize.text;
            var DimDistance = 1.5 * DimFontSize;
            // 构建要发送到 Illustrator 的 JavaScript 代码
            var code = 'if (app.documents.length > 0) {\n' +
                '    var doc = app.activeDocument;\n' +
                '    var selections = doc.selection;\n' +
                '    var activeIndex = doc.artboards.getActiveArtboardIndex();\n' +
                '    try {\n' +
                '        var specsLayer = doc.layers["框线_" + activeIndex];\n' +
                '        specsLayer.locked = false;\n' +
                '    } catch (err) {\n' +
                '        var specsLayer = doc.layers.add();\n' +
                '        specsLayer.name = "框线_" + activeIndex;\n' +
                '    }\n' +
                '    if (selections.length > 0) {\n' +
                '        startSpec();\n' +
                '    }\n' +
                '}\n' +
                'function startSpec() {\n' +
                '    if (' + win.Dimension.name1.topdim.value + ') {\n' +
                '       specSingle(getSelectionCombinedBounds(selections), "Top", ' + DimDistance + ');\n' +
                '    }\n' +
                '    if (' + win.Dimension.name1.bottomdim.value + ') {\n' +
                '        specSingle(getSelectionCombinedBounds(selections), "Bottom", ' + DimDistance + ');\n' +
                '    }\n' +
                '    if (' + win.Dimension.name1.leftdim.value + ') {\n' +
                '        specSingle(getSelectionCombinedBounds(selections), "Left", ' + DimDistance + ');\n' +
                '    }\n' +
                '    if (' + win.Dimension.name1.rightdim.value + ') {\n' +
                '        specSingle(getSelectionCombinedBounds(selections), "Right", ' + DimDistance + ');\n' +
                '    }\n' +
                '}\n' +
                'function getSelectionCombinedBounds(selections) {\n' +
                '    var overallBounds = selections[0].geometricBounds;\n' +
                '    for (var i = 1; i < selections.length; i++) {\n' +
                '        var bounds = selections[i].geometricBounds;\n' +
                '        overallBounds[0] = Math.min(overallBounds[0], bounds[0]);\n' +
                '        overallBounds[1] = Math.max(overallBounds[1], bounds[1]);\n' +
                '        overallBounds[2] = Math.max(overallBounds[2], bounds[2]);\n' +
                '        overallBounds[3] = Math.min(overallBounds[3], bounds[3]);\n' +
                '    }\n' +
                '    return overallBounds;\n' +
                '}\n' +
                'function mm2pt(v) {\n' +
                '    v = new UnitValue(v, "mm").as("pt");\n' +
                '    return v;\n' +
                '}\n' +
                'function group(layer, items) {\n' +
                '    var newGroup = layer.groupItems.add();\n' +
                '    for (var i = 0; i < items.length; i++) {\n' +
                '        items[i].move(newGroup, ElementPlacement.PLACEATEND);\n' +
                '    }\n' +
                '}\n' +
                'function specSingle(bound, where, size) {\n' +
                '    var doc = app.activeDocument;\n' +
                '    var redcolor = new RGBColor;\n' +
                '    redcolor.red = 255;\n' +
                '    redcolor.green = 0;\n' +
                '    redcolor.blue = 31;\n' +
                '    var gap = 5;\n' +
                '    specsLayer.locked = false;\n' +
                '    var w = bound[2] - bound[0];\n' +
                '    var h = bound[1] - bound[3];\n' +
                '    var a = bound[0];\n' +
                '    var b = bound[2];\n' +
                '    var c = bound[1];\n' +
                '    var xy = "x";\n' +
                '    var dir = 1;\n' +
                '    switch (where) {\n' +
                '        case "Top":\n' +
                '            a = bound[0];\n' +
                '            b = bound[2];\n' +
                '            c = bound[1];\n' +
                '            xy = "x";\n' +
                '            dir = 1;\n' +
                '            break;\n' +
                '        case "Right":\n' +
                '            a = bound[1];\n' +
                '            b = bound[3];\n' +
                '            c = bound[2];\n' +
                '            xy = "y";\n' +
                '            dir = 1;\n' +
                '            break;\n' +
                '        case "Bottom":\n' +
                '            a = bound[0];\n' +
                '            b = bound[2];\n' +
                '            c = bound[3];\n' +
                '            xy = "x";\n' +
                '            dir = -1;\n' +
                '            break;\n' +
                '        case "Left":\n' +
                '            a = bound[1];\n' +
                '            b = bound[3];\n' +
                '            c = bound[0];\n' +
                '            xy = "y";\n' +
                '            dir = -1;\n' +
                '            break;\n' +
                '    }\n' +
                '    var lines = new Array();\n' +
                '    if (xy == "x") {\n' +
                '        lines[0] = new Array([a, c + (gap) * dir]);\n' +
                '        lines[0].push([a, c + (gap + size) * dir]);\n' +
                '        lines[1] = new Array([b, c + (gap) * dir]);\n' +
                '        lines[1].push([b, c + (gap + size) * dir]);\n' +
                '        lines[2] = new Array([a, c + (gap + size - 10) * dir]);\n' +
                '        lines[2].push([b, c + (gap + size - 10) * dir]);\n' +
                '        if (where == "Top") {\n' +
                '            var t = specLabel(w, (a + b) / 2, c, redcolor);\n' +
                '            t.top += t.height + size - gap;\n' +
                '        } else {\n' +
                '            var t = specLabel(w, (a + b) / 2, c, redcolor);\n' +
                '            t.top -= t.height + gap;\n' +
                '        }\n' +
                '        t.left -= t.width / 2;\n' +
                '    } else {\n' +
                '        lines[0] = new Array([c + (gap) * dir, a]);\n' +
                '        lines[0].push([c + (gap + size) * dir, a]);\n' +
                '        lines[1] = new Array([c + (gap) * dir, b]);\n' +
                '        lines[1].push([c + (gap + size) * dir, b]);\n' +
                '        lines[2] = new Array([c + (gap + size - 10) * dir, a]);\n' +
                '        lines[2].push([c + (gap + size - 10) * dir, b]);\n' +
                '        if (where == "Left") {\n' +
                '            var t = specLabel(h, c, (a + b) / 2, redcolor);\n' +
                '            t.left -= t.width / 2 + gap + t.height;\n' +
                '        } else {\n' +
                '            var t = specLabel(h, c, (a + b) / 2, redcolor);\n' +
                '            t.left += t.height - gap;\n' +
                '        }\n' +
                '        t.top += t.height / 2;\n' +
                '        t.rotate(90);\n' +
                '        t.left -= t.width / 2;\n' +
                '    }\n' +
                '    var specgroup = new Array(t);\n' +
                '    for (var i = 0; i < lines.length; i++) {\n' +
                '        var p = doc.pathItems.add();\n' +
                '        p.setEntirePath(lines[i]);\n' +
                '        p.strokeColor = redcolor;\n' +
                '        specgroup.push(p);\n' +
                '    }\n' +
                '    group(specsLayer, specgroup);\n' +
                '    specsLayer.locked = true;\n' +
                '}\n' +
                'function specLabel(val, x, y, color) {\n' +
                '    var doc = app.activeDocument;\n' +
                '    var decimals = 1;\n' +
                '    var t = doc.textFrames.add();\n' +
                '    t.textRange.characterAttributes.size = ' + DimFontSize + ';\n' +
                '    t.textRange.characterAttributes.textFont = app.textFonts.getByName("SimHei");\n' +
                '    t.textRange.characterAttributes.alignment = StyleRunAlignmentType.center;\n' +
                '    t.textRange.characterAttributes.fillColor = color;\n' +
                '    var displayUnitsLabel = ' + win.Dimension.name2.ShowUnits.value + ';\n' +
                '    var v = val;\n' +
                '    var unitsLabel = "";\n' +
                '    switch (doc.rulerUnits) {\n' +
                '        case RulerUnits.Picas:\n' +
                '            v = new UnitValue(v, "pt").as("pc");\n' +
                '            var vd = v - Math.floor(v);\n' +
                '            vd = 12 * vd;\n' +
                '            v = Math.floor(v) + "p" + vd.toFixed(decimals);\n' +
                '            break;\n' +
                '        case RulerUnits.Inches:\n' +
                '            v = new UnitValue(v, "pt").as("in");\n' +
                '            v = parseFloat(v.toFixed(decimals));\n' +
                '            unitsLabel = "in";\n' +
                '            break;\n' +
                '        case RulerUnits.Millimeters:\n' +
                '            v = new UnitValue(v, "pt").as("mm");\n' +
                '            v = parseFloat(v.toFixed(decimals));\n' +
                '            unitsLabel = "mm";\n' +
                '            break;\n' +
                '        case RulerUnits.Centimeters:\n' +
                '            v = new UnitValue(v, "pt").as("cm");\n' +
                '            v = parseFloat(v.toFixed(decimals));\n' +
                '            unitsLabel = "cm";\n' +
                '            break;\n' +
                '        case RulerUnits.Pixels:\n' +
                '            v = new UnitValue(v, "pt").as("px");\n' +
                '            v = parseFloat(v.toFixed(decimals));\n' +
                '            unitsLabel = "px";\n' +
                '            break;\n' +
                '        default:\n' +
                '            v = new UnitValue(v, "pt").as("pt");\n' +
                '            v = parseFloat(v.toFixed(decimals));\n' +
                '            unitsLabel = "pt";\n' +
                '    }\n' +
                '    if (displayUnitsLabel) {\n' +
                '        t.contents = v + unitsLabel;\n' +
                '        if (t.width > mm2pt(v)) {\n' +
                '            t.contents = v;\n' +
                '        }\n' +
                '    } else {\n' +
                '        t.contents = v;\n' +
                '    }\n' +
                '    t.top = y;\n' +
                '    t.left = x;\n' +
                '    return t;\n' +
                '}';
            // 发送代码到 Illustrator
            buildMsg(code);
        }
        win.center();
        win.show();

        // 保存偏好设置
        function savePreferences() {
            app.preferences['TopDim'] = win.Dimension.name1.topdim.value;
            app.preferences['BottomDim'] = win.Dimension.name1.bottomdim.value;
            app.preferences['LeftDim'] = win.Dimension.name1.leftdim.value;
            app.preferences['RightDim'] = win.Dimension.name1.rightdim.value;
            app.preferences['DimFontSize'] = win.Dimension.name2.DimFontSize.text;
        }

        // 获取偏好设置
        function getPreference(key, defaultValue) {
            var preference = app.preferences[key];
            if (preference == undefined) {
                return defaultValue;
            }
            return preference;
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
    }
}

function SelectFontText() {
    if (app.documents.length > 0) {

        var doc = app.activeDocument;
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
        function sortfonts(fonts) {
            var temp = {};
            for (var k = 0; k < fonts.length; k++) temp[fonts[k]] = 1;
            var uniqueFonts = [];
            for (var key in temp) uniqueFonts.push(key);
            uniqueFonts.sort(function (a, b) {
                return a.localeCompare(b); // 字母顺序排序
            });
            return uniqueFonts;
        }

        var uniqueFonts = sortfonts(fonts);
        
        // ========================
        // 3. 创建实时选择界面
        // ========================
        var win = new Window("palette", "字体选择器");
        win.alignChildren = ['fill', ''];
        //win.orientation = "column";
        //win.preferredSize = [320, 400];

        // 字体列表框
        var listbox = win.add("listbox", undefined, uniqueFonts, {
            multiselect: false,
            scrolling: true
        });

        listbox.preferredSize = [250, 350]; // 可滚动区域
        listbox.selection = 0; // 默认选中第一项

        // 状态栏显示当前选择
        win.add("statictext", undefined, "已选择字体：");
        var statusBar = win.add("edittext", undefined, uniqueFonts[0]);
        
        //statusBar.preferredSize = [300, 20];

        // ========================
        // 4. 实时选择逻辑
        // ========================
        listbox.onChange = function () {
            try {
                var code =
                    'var doc = app.activeDocument;\n' +
                    // 执行选择操作
                    'var selections = [];\n' +
                    'for (var j = 0; j < doc.textFrames.length; j++) {\n' +
                    '    try {\n' +
                    '        var textRange = doc.textFrames[j].textRange;\n' +
                    '        if (textRange.characterAttributes.textFont.name === "' + listbox.selection.text + '") {\n' +
                    '            selections.push(textRange);\n' +
                    '        }\n' +
                    '    } catch (e) { /* 忽略错误 */ }\n' +
                    '}\n' +
                    'app.selection = selections;\n';

                // 发送代码到 Illustrator
                buildMsg(code);

                // 更新状态栏
                statusBar.text = listbox.selection.text;

            } catch (e) {
                statusBar.text = "";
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
            var aiVersion = app.version.split('.')[0];
            var bt = new BridgeTalk;
            bt.target = "illustrator-" + aiVersion;
            bt.body = 'var doc = app.activeDocument;\n' +
                        'var fonts = [];\n' +
                        'for (var i = 0; i < doc.textFrames.length; i++) {\n' +
                        '    try {\n' +
                        '        var textFrame = doc.textFrames[i];\n' +
                        '        if (textFrame.contents.replace(/\s/g, "") === "") continue;\n' +
                        '        var textRange = textFrame.textRange;\n' +
                        '        var font = textRange.characterAttributes.textFont;\n' +
                        '        if (font && font.name) fonts.push(font.name);\n' +
                        '    } catch (e) { /* 忽略转曲文本等异常 */ }\n' +
                        '}\n' +
                        'fonts;';
            bt.onError = function (err) {
                alert('btSend: ' + err.body);
            };
            bt.onResult = function (result) {
                var result = result.body;
                var fonts = result.split(',');
                var uniqueFonts = sortfonts(fonts);
                listbox.removeAll();
                for (var i = 0; i < uniqueFonts.length; i++) {
                    listbox.add("item", uniqueFonts[i]);
                }
            };
            bt.send();
        };
        closeBtn.onClick = function () {
            win.close();
        };

        // ========================
        // 初始选中项处理
        // ========================
        if (uniqueFonts.length > 0) {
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
}

// 绘制条码
function EAN13minics2() {
    // Create Barcode EAN-13mini v 1.0.9
    // (с) 2010-2011. Dmitry Yagupov 
    // www.za-vod.ru
    // info@za-vod.ru


    //#target illustrator
    var fos = Folder.fs;
    //Get Version AI
    var versionAI = parseInt(version.substr(0, 2));
    //alert(versionAI);
    var EANdlgStr = '';
    //Get fullPath to Script file
    if (fos == 'Windows') {
        var pathJSX = $.fileName;
        pathJSX = pathJSX.substring(0, pathJSX.lastIndexOf("\\"));
        pathJSX = replace_string(pathJSX, '\\', '/');
        pathJSX = '/' + replace_string(pathJSX, ':', '');
    }
    else {
        var pathJSX = Folder.desktop;
    }
    var docRef = activeDocument;
    var EANGroup = docRef.activeLayer.groupItems.add();

    var mm = 2.834645669; //convert point to mm
    var blk = 0.33;
    var blkD = blk * 7;
    var blkE = blk * 3;
    var blkC = blk * 5;
    var blkH = 22.85;
    var blkHE = 24.5;
    var zX = 0;
    var zY = 0;
    var tablEAN = new Array(10);

    tablEAN[0] = "AAAAAA";
    tablEAN[1] = "AABABB";
    tablEAN[2] = "AABBAB";
    tablEAN[3] = "AABBBA";
    tablEAN[4] = "ABAABB";
    tablEAN[5] = "ABBAAB";
    tablEAN[6] = "ABBBAA";
    tablEAN[7] = "ABABAB";
    tablEAN[8] = "ABABBA";
    tablEAN[9] = "ABBABA";


    var EAN = "";

    // Set Zero point ruler on Document

    var hDoc = docRef.height;
    var wDoc = docRef.width;

    docRef.rulerOrigin = Array(0, hDoc);



    // Set color values for the CMYK object
    var barColor = new CMYKColor();
    barColor.black = 100;
    barColor.cyan = 0;
    barColor.magenta = 0;
    barColor.yellow = 0;


    //*******************************************
    // Create Dialog Window

    var res =
        "dialog { alignChildren: 'fill', text: 'EAN-13 条码', \
            digit12: Panel { orientation: 'column', \
            text: 'EAN-13', \
            name2: Group { orientation: 'row', \
            s: StaticText { text:'输入12位代码:' }, \
            e: EditText { characters: 12 } ,\
            sh: StaticText { text:'<?>' }, \
          } \
          }, \
            buttons: Group { orientation: 'row', alignment: 'center', \
            okBtn: Button { text:'确定', properties:{name:'ok'} }, \
            cancelBtn: Button { text:'取消', properties:{name:'cancel'} } \
          } \
        }";

    if (versionAI > 12) {
        win = new Window(res);

        try {
            var imgbar = new File(pathJSX + '/barcode.png');

            // Add Picture Barcode to Dialog Window

            win.add("image", [16, 16, 116, 57], imgbar);
        } catch (e) {
        }

        // Check If enter only digit 0-9
        win.digit12.name2.e.onChanging = function () {
            var nowEnter = win.digit12.name2.e.text;
            var vPattern = /[^0-9]/;
            var noneD = /\D/g;
            var result = vPattern.test(nowEnter);

            if (result == true) {
                nowEnter = nowEnter.replace(noneD, "");
                win.digit12.name2.e.text = nowEnter;
                alert('此字段只允许输入数字.');
            }

            if (nowEnter.length > 12) {
                alert('You enter more 12 digit');
                nowEnter = nowEnter.substring(0, 12);
                win.digit12.name2.e.text = nowEnter;

            }

            var chk13 = SUM13(nowEnter);

            EAN = nowEnter + chk13;
            win.digit12.name2.sh.text = chk13;
        }

        // OK botton Click
        win.buttons.okBtn.onClick = function actionPlace() {
            var enterDigits = win.digit12.name2.e.text.length;

            //chkLayer();

            if (enterDigits == 12) {

                CreatEAN();
                actionCanceled();

            }
            else
                alert('你没有输入12位数字');

        }

        win.buttons.cancelBtn.onClick = function exitDlg() {
            win.close();
        }


        win.center();
    }
    else win = "";


    //CS-CS2

    if (versionAI > 12) {
        win.show();
    }
    else {
        var EANCS = prompt('首先输入12位数字代码', '');
        if (EANCS != null) {
            var enterDigits = EANCS.length;
            //chkLayer();
            var chk13 = SUM13(EANCS);
            EAN = EANCS + chk13;

            if (enterDigits == 12) {
                CreatEAN();
            }
            else
                alert('你没有输入12位数字');
        }
        else alert('你没有输入任何内容');

    }



    function actionCanceled() {
        win.close();
    }


    function chkLayer() {
        //create layer "EAN-13" if exist
        try {
            var stL = docRef.layers.getByName('EAN-13');
        }
        catch (ex) {
            var stL = docRef.layers.add();
            stL.name = "EAN-13";
        }
        EANGroup.move(stL, ElementPlacement.PLACEATEND);
    }



    function replace_string(txt, cut_str, paste_str) {
        var f = 0;
        var ht = '';
        ht = ht + txt;
        f = ht.indexOf(cut_str);
        while (f != -1) {

            f = ht.indexOf(cut_str);
            if (f > 0) {
                ht = ht.substr(0, f) + paste_str + ht.substr(f + cut_str.length);
            };
        };
        return ht
    };



    function totext() {

        var over12 = dlg.alertBtnsPnl2.titleEt.text;
        if (over12.length > 12)
            dlg.alertBtnsPnl2.titleEt.text = over12.substring(0, 12);
        var chk13 = SUM13(over12);
        dlg.alertBtnsPnl2.TirSt.text = chk13;
        EAN = over12 + chk13;

    }

    function CreatEAN() {

        zX = 5;
        zY = 5;

        var chkSum13 = SUM13(EAN);



        SE();

        zX += blkE;
        numBlokA1();

        switch (EAN.charAt(0)) {

            case '0':
                for (var j = 2; j < 7; j++) {
                    numBlokAB(tablEAN[0].charAt(j - 1), j);
                    zX += blkD;
                }
                CENTER();
                zX += blkC;
                for (var u = 7; u < 13; u++) {
                    numBlokC(u);
                    zX += blkD;
                }

                break;
            case '1':
                for (var j = 2; j < 7; j++) {
                    numBlokAB(tablEAN[1].charAt(j - 1), j);
                    zX += blkD;
                }
                CENTER();
                zX += blkC;
                for (var u = 7; u < 13; u++) {
                    numBlokC(u);
                    zX += blkD;
                }

                break;
            case '2':
                for (var j = 2; j < 7; j++) {
                    numBlokAB(tablEAN[2].charAt(j - 1), j);
                    zX += blkD;
                }
                CENTER();
                zX += blkC;
                for (var u = 7; u < 13; u++) {
                    numBlokC(u);
                    zX += blkD;
                }

                break;
            case '3':
                for (var j = 2; j < 7; j++) {
                    numBlokAB(tablEAN[3].charAt(j - 1), j);
                    zX += blkD;
                }
                CENTER();
                zX += blkC;
                for (var u = 7; u < 13; u++) {
                    numBlokC(u);
                    zX += blkD;
                }

                break;
            case '4':
                for (var j = 2; j < 7; j++) {
                    numBlokAB(tablEAN[4].charAt(j - 1), j);
                    zX += blkD;
                }
                CENTER();
                zX += blkC;
                for (var u = 7; u < 13; u++) {
                    numBlokC(u);
                    zX += blkD;
                }

                break;
            case '5':
                for (var j = 2; j < 7; j++) {
                    numBlokAB(tablEAN[5].charAt(j - 1), j);
                    zX += blkD;
                }
                CENTER();
                zX += blkC;
                for (var u = 7; u < 13; u++) {
                    numBlokC(u);
                    zX += blkD;
                }

                break;
            case '6':
                for (var j = 2; j < 7; j++) {
                    numBlokAB(tablEAN[6].charAt(j - 1), j);
                    zX += blkD;
                }
                CENTER();
                zX += blkC;
                for (var u = 7; u < 13; u++) {
                    numBlokC(u);
                    zX += blkD;
                }

                break;
            case '7':
                for (var j = 2; j < 7; j++) {
                    numBlokAB(tablEAN[7].charAt(j - 1), j);
                    zX += blkD;
                }
                CENTER();
                zX += blkC;
                for (var u = 7; u < 13; u++) {
                    numBlokC(u);
                    zX += blkD;
                }

                break;
            case '8':
                for (var j = 2; j < 7; j++) {
                    numBlokAB(tablEAN[8].charAt(j - 1), j);
                    zX += blkD;
                }
                CENTER();
                zX += blkC;
                for (var u = 7; u < 13; u++) {
                    numBlokC(u);
                    zX += blkD;
                }

                break;
            case '9':
                for (var j = 2; j < 7; j++) {
                    numBlokAB(tablEAN[9].charAt(j - 1), j);
                    zX += blkD;
                }
                CENTER();
                zX += blkC;
                for (var u = 7; u < 13; u++) {
                    numBlokC(u);
                    zX += blkD;
                }

                break;

        }
        SE();

        textEAN();
    }

    //============== Function create text number code
    function textEAN() {

        var posXGroup = 10; // X coordinate Barcode
        var XGr = parseInt(posXGroup);

        var posYGroup = 10;  // Y coordinate Barcode
        var YGr = parseInt(posYGroup);

        zX = 5;
        zY = 5;
        var pointTextRef1 = EANGroup.textFrames.add();
        pointTextRef1.textRange.size = 9;
        pointTextRef1.contents = EAN.charAt(0);
        pointTextRef1.top = (zY - 23) * mm;
        pointTextRef1.left = (zX - 2) * mm;
        pointTextRef1.textRange.characterAttributes.textFont = textFonts.getByName("ocrb10");

        var pointTextRef2 = EANGroup.textFrames.add();
        pointTextRef2.textRange.size = 9;
        pointTextRef2.contents = EAN.substring(1, 7);
        pointTextRef2.top = (zY - 23) * mm;
        pointTextRef2.left = (zX + 1) * mm;
        pointTextRef2.textRange.characterAttributes.textFont = textFonts.getByName("ocrb10");

        var pointTextRef3 = EANGroup.textFrames.add();
        pointTextRef3.textRange.size = 9;
        pointTextRef3.contents = EAN.substring(7, 13);
        pointTextRef3.top = (zY - 23) * mm;
        pointTextRef3.left = (zX + 16) * mm;
        pointTextRef3.textRange.characterAttributes.textFont = textFonts.getByName("ocrb10");

        EANGroup.position = Array(XGr * mm, -YGr * mm);

        redraw();

    }

    //============ 
    function numBlokA1() {

        switch (EAN.charAt(1)) {
            case '0':
                A_0();
                break;
            case '1':
                A_1();
                break;
            case '2':
                A_2();
                break;
            case '3':
                A_3();
                break;
            case '4':
                A_4();
                break;
            case '5':
                A_5();
                break;
            case '6':
                A_6();
                break;
            case '7':
                A_7();
                break;
            case '8':
                A_8();
                break;
            case '9':
                A_9();
                break;

        }
        zX += blkD;
    }

    //============ 
    function numBlokC(numC) {

        switch (EAN.charAt(numC)) {
            case '0':
                C_0();
                break;
            case '1':
                C_1();
                break;
            case '2':
                C_2();
                break;
            case '3':
                C_3();
                break;
            case '4':
                C_4();
                break;
            case '5':
                C_5();
                break;
            case '6':
                C_6();
                break;
            case '7':
                C_7();
                break;
            case '8':
                C_8();
                break;
            case '9':
                C_9();
                break;
        }

    }

    //============ 
    function numBlokAB(ab, digBlok) {

        switch (ab) {
            case 'A':
                switch (EAN.charAt(digBlok)) {
                    case '0':
                        A_0();
                        break;
                    case '1':
                        A_1();
                        break;
                    case '2':
                        A_2();
                        break;
                    case '3':
                        A_3();
                        break;
                    case '4':
                        A_4();
                        break;
                    case '5':
                        A_5();
                        break;
                    case '6':
                        A_6();
                        break;
                    case '7':
                        A_7();
                        break;
                    case '8':
                        A_8();
                        break;
                    case '9':
                        A_9();
                        break;

                }
                break;

            case 'B':
                switch (EAN.charAt(digBlok)) {
                    case '0':
                        B_0();
                        break;
                    case '1':
                        B_1();
                        break;
                    case '2':
                        B_2();
                        break;
                    case '3':
                        B_3();
                        break;
                    case '4':
                        B_4();
                        break;
                    case '5':
                        B_5();
                        break;
                    case '6':
                        B_6();
                        break;
                    case '7':
                        B_7();
                        break;
                    case '8':
                        B_8();
                        break;
                    case '9':
                        B_9();
                        break;

                }
                break;


        }
    }


    function SUM13(EAN12) {
        var sumSt1;
        var sumSt2;
        if (EAN12.length < 12)
            sumSt2 = "<?>";
        else {

            sumSt1 = parseInt(EAN12.charAt(1)) + parseInt(EAN12.charAt(3)) + parseInt(EAN12.charAt(5)) + parseInt(EAN12.charAt(7)) + parseInt(EAN12.charAt(9)) + parseInt(EAN12.charAt(11));
            sumSt1 *= 3;
            sumSt1 += parseInt(EAN12.charAt(0)) + parseInt(EAN12.charAt(2)) + parseInt(EAN12.charAt(4)) + parseInt(EAN12.charAt(6)) + parseInt(EAN12.charAt(8)) + parseInt(EAN12.charAt(10));
            sumSt2 = sumSt1 % 10;
            if (!(sumSt2 == 0)) {
                sumSt2 = 10 - sumSt2;
            }

            else {
                sumSt2 = 0;

            }
        }
        return sumSt2;
    }


    function rectGuide(y1, x1, RGw, RGh, gd, lock) {
        var rect = EANGroup.pathItems.rectangle(x1 * mm, y1 * mm, RGw * mm, RGh * mm);
        rect.stroked = true;
        rect.filled = false;
        rect.guides = gd;
        rect.locked = lock;
    }


    function rect(y1, x1, Rw, Rh, colorFill) {
        var rect = EANGroup.pathItems.rectangle(x1 * mm, y1 * mm, Rw * mm, Rh * mm);

        rect.stroked = false;
        rect.filled = true;
        rect.fillColor = colorFill;
    }



    function A_0() {
        rect(zX + blk * 3, zY, blk * 2, blkH, barColor);
        rect(zX + blk * 6, zY, blk, blkH, barColor);
    }
    function A_1() {
        rect(zX + blk * 2, zY, blk * 2, blkH, barColor);
        rect(zX + blk * 6, zY, blk, blkH, barColor);
    }
    function A_2() {
        rect(zX + blk * 2, zY, blk, blkH, barColor);
        rect(zX + blk * 5, zY, blk * 2, blkH, barColor);
    }
    function A_3() {
        rect(zX + blk, zY, blk * 4, blkH, barColor);
        rect(zX + blk * 6, zY, blk, blkH, barColor);
    }
    function A_4() {
        rect(zX + blk, zY, blk, blkH, barColor);
        rect(zX + blk * 5, zY, blk * 2, blkH, barColor);
    }
    function A_5() {
        rect(zX + blk, zY, blk * 2, blkH, barColor);
        rect(zX + blk * 6, zY, blk, blkH, barColor);
    }
    function A_6() {
        rect(zX + blk, zY, blk, blkH, barColor);
        rect(zX + blk * 3, zY, blk * 4, blkH, barColor);
    }
    function A_7() {
        rect(zX + blk, zY, blk * 3, blkH, barColor);
        rect(zX + blk * 5, zY, blk * 2, blkH, barColor);
    }
    function A_8() {
        rect(zX + blk, zY, blk * 2, blkH, barColor);
        rect(zX + blk * 4, zY, blk * 3, blkH, barColor);
    }
    function A_9() {
        rect(zX + blk * 3, zY, blk, blkH, barColor);
        rect(zX + blk * 5, zY, blk * 2, blkH, barColor);
    }

    function B_0() {
        rect(zX + blk, zY, blk, blkH, barColor);
        rect(zX + blk * 4, zY, blk * 3, blkH, barColor);
    }
    function B_1() {
        rect(zX + blk, zY, blk * 2, blkH, barColor);
        rect(zX + blk * 5, zY, blk * 2, blkH, barColor);
    }
    function B_2() {
        rect(zX + blk * 2, zY, blk * 2, blkH, barColor);
        rect(zX + blk * 5, zY, blk * 2, blkH, barColor);
    }
    function B_3() {
        rect(zX + blk, zY, blk, blkH, barColor);
        rect(zX + blk * 6, zY, blk, blkH, barColor);
    }
    function B_4() {
        rect(zX + blk * 2, zY, blk * 3, blkH, barColor);
        rect(zX + blk * 6, zY, blk, blkH, barColor);
    }
    function B_5() {
        rect(zX + blk, zY, blk * 3, blkH, barColor);
        rect(zX + blk * 6, zY, blk, blkH, barColor);
    }
    function B_6() {
        rect(zX + blk * 4, zY, blk, blkH, barColor);
        rect(zX + blk * 6, zY, blk, blkH, barColor);
    }
    function B_7() {
        rect(zX + blk * 2, zY, blk, blkH, barColor);
        rect(zX + blk * 6, zY, blk, blkH, barColor);
    }
    function B_8() {
        rect(zX + blk * 3, zY, blk, blkH, barColor);
        rect(zX + blk * 6, zY, blk, blkH, barColor);
    }
    function B_9() {
        rect(zX + blk * 2, zY, blk, blkH, barColor);
        rect(zX + blk * 4, zY, blk * 3, blkH, barColor);
    }

    function C_0() {
        rect(zX, zY, blk * 3, blkH, barColor);
        rect(zX + blk * 5, zY, blk, blkH, barColor);
    }
    function C_1() {
        rect(zX, zY, blk * 2, blkH, barColor);
        rect(zX + blk * 4, zY, blk * 2, blkH, barColor);
    }
    function C_2() {
        rect(zX, zY, blk * 2, blkH, barColor);
        rect(zX + blk * 3, zY, blk * 2, blkH, barColor);
    }
    function C_3() {
        rect(zX, zY, blk, blkH, barColor);
        rect(zX + blk * 5, zY, blk, blkH, barColor);
    }
    function C_4() {
        rect(zX, zY, blk, blkH, barColor);
        rect(zX + blk * 2, zY, blk * 3, blkH, barColor);
    }
    function C_5() {
        rect(zX, zY, blk, blkH, barColor);
        rect(zX + blk * 3, zY, blk * 3, blkH, barColor);
    }
    function C_6() {
        rect(zX, zY, blk, blkH, barColor);
        rect(zX + blk * 2, zY, blk, blkH, barColor);
    }
    function C_7() {
        rect(zX, zY, blk, blkH, barColor);
        rect(zX + blk * 4, zY, blk, blkH, barColor);
    }
    function C_8() {
        rect(zX, zY, blk, blkH, barColor);
        rect(zX + blk * 3, zY, blk, blkH, barColor);
    }
    function C_9() {
        rect(zX, zY, blk * 3, blkH, barColor);
        rect(zX + blk * 4, zY, blk, blkH, barColor);
    }


    function SE() {

        rect(zX, zY, blk, blkHE, barColor);
        rect(zX + blk * 2, zY, blk, blkHE, barColor);

    }


    function CENTER() {
        rect(zX + blk, zY, blk, blkHE, barColor);
        rect(zX + blk * 3, zY, blk, blkHE, barColor);
    }
}


// 取消所有编组
function unAllGroup() {
    function ungroupRecursive(items) {
        var hasGroup = false;
        for (var i = items.length - 1; i >= 0; i--) {
            if (items[i].typename === "GroupItem") {
                app.executeMenuCommand("ungroup"); // 解除当前层编组‌:ml-citation{ref="1" data="citationList"}
                hasGroup = true;
                break; // 每次仅处理一个编组以避免索引错乱
            }
        }
        if (hasGroup) {
            ungroupRecursive(app.activeDocument.selection); // 递归处理新解组后的对象‌:ml-citation{ref="1,2" data="citationList"}
        }
    }

    var doc = app.activeDocument;
    if (doc.selection.length > 0) {
        ungroupRecursive(doc.selection);
    } else {
        alert("请先选中编组对象");
    }
}

// 选择所有文本
function selectTextFrame() {
    // 获取当前文档和选中的对象
    var doc = app.activeDocument;
    var selectedItems = doc.selection;

    // 筛选出所有文字对象（TextFrame 或 TextPath）
    var textItems = [];
    for (var i = 0; i < selectedItems.length; i++) {
        var item = selectedItems[i];
        // 判断是否为文本框架或路径文本
        if (item.typename === "TextFrame" || item.typename === "TextPath") {
            textItems.push(item);
        }
    }
    // 重置选择集，仅保留文字对象
    doc.selection = textItems;
}

// 改变至半角标点符号
function FulltoHalf(str) {
    var str = str.replace(/，/g, ','),
        str = str.replace(/。/g, '.'),
        str = str.replace(/（/g, '('),
        str = str.replace(/）/g, ')'),
        str = str.replace(/【/g, '['),
        str = str.replace(/】/g, ']'),
        str = str.replace(/：/g, ':'),
        str = str.replace(/；/g, ';'),
        str = str.replace(/・/g, '·')
    return str;
}

// 改变至全角标点符号
function HalftoFull(str) {
    var str = str.replace(/\,/g, '，'),
        str = str.replace(/\./g, '。'),
        str = str.replace(/\(/g, '（'),
        str = str.replace(/\)/g, '）'),
        str = str.replace(/\[/g, '【'),
        str = str.replace(/\]/g, '】'),
        str = str.replace(/\:/g, '：'),
        str = str.replace(/\;/g, '；'),
        str = str.replace(/·/g, '・')
    return str;
}

// 选择文字内标点全角半角转换
function FullAndHalf(state) {
    if (app.documents.length > 0) {
        var doc = app.activeDocument;
        var selectedItems = doc.selection;

        if (selectedItems.length > 0) {
            for (var i = 0; i < selectedItems.length; i++) {
                var item = selectedItems[i];
                if (item.typename == "GroupItem") {
                    var groupItems = item.pageItems;
                    for (var j = 0; j < groupItems.length; j++) {
                        var item = groupItems[j];
                        if (item.typename == "TextFrame") {
                            item.textRange.characterAttributes.capitalization = FontCapsOption.NORMALCAPS;
                            switch (state) {
                                case "HALF":
                                    item.contents = FulltoHalf(item.contents);
                                    break;
                                case "FULL":
                                    item.contents = HalftoFull(item.contents);
                                    break;
                            }
                        }
                    }
                } else if (item.typename == "TextFrame") {
                    item.textRange.characterAttributes.capitalization = FontCapsOption.NORMALCAPS;
                    switch (state) {
                        case "HALF":
                            item.contents = FulltoHalf(item.contents);
                            break;
                        case "FULL":
                            item.contents = HalftoFull(item.contents);
                            break;
                    }
                }
            }
        }
    }
}

// 改变文字对齐点,位置不变
function alignTextFieldLocation(location) {
    /////////////////////////////////////////////////////////////////
    //Align Ungrouped Textfields to Center (Without Shifting Text) v.1 -- CS 
    //>=--------------------------------------
    // When a user clicks the "Align" buttons on the Paragraph tab, 
    // Illustrator shifts the text visually from it's original position.
    //
    // I wanted to be able to quickly change the paragraph alignment to center
    // without having to reposition the text.
    //
    // Here's the script to do it.
    //
    // At the top of the code is a list of acceptable variables to substitute if you
    // want to adapt the script to always justify to some other alignment than center.
    //>=--------------------------------------
    // JS code (c) copyright: John Wundes ( john@wundes.com ) www.wundes.com
    //copyright full text here:  http://www.wundes.com/js4ai/copyright.txt
    ////////////////////////////////////////////////////////////////// 
    switch (location) {
        case "LEFT":
            myJust = Justification.FULLJUSTIFYLASTLINELEFT;
            break;
        case "CENTER":
            myJust = Justification.CENTER;
            break;
        case "RIGHT":
            myJust = Justification.RIGHT;
            break;
    }
    // or set to whatever you want:
    // Justification.CENTER
    // Justification.FULLJUSTIFY
    // Justification.FULLJUSTIFYLASTLINECENTER
    // Justification.FULLJUSTIFYLASTLINELEFT
    // Justification.FULLJUSTIFYLASTLINERIGHT
    // Justification.LEFT
    // Justification.RIGHT

    //Array for storing text x,y coordinates.
    locArr = new Array();

    //try {
    // Check current document for textFrames.
    if (app.documents.length < 1) {
        alert("打开包含制表符的段落的文档.");
    }
    else {
        docRef = app.activeDocument;
        if (docRef.textFrames.length < 1) {
            alert("打开包含制表符的段落的文档.");
        }
        else {
            sel = docRef.selection;
            var slen = sel.length;
            for (var x = 0; x < slen; x++) {
                if (sel[x].typename == "TextFrame") {
                    addtoList(sel[x]);
                }
            }

            for (all in locArr) {
                locArr[all][0].story.textRange.justification = myJust;
                locArr[all][0].top = locArr[all][1];
                locArr[all][0].left = locArr[all][2];
            }

        }
    }
    //}
    //catch (e) {
    //    alert("Script Failed! Here's why:\n" + e);
    //}
    //creates a mini-object to add to the locArr array.
    function addtoList(obj) {
        var temp = new Array();
        temp[0] = obj;
        temp[1] = obj.top;
        temp[2] = obj.left;
        locArr.push(temp);
    }
}

// 编辑多个文本
function MultiEditText() {
    /*
      MultiEditText.jsx for Adobe Illustrator
      Description: Bulk editing of text frame contents. Replaces content separately or with the same text
      Date: March, 2024
      Modification date: April, 2024
      Author: Sergey Osokin, email: hi@sergosokin.ru
    
      Installation: https://github.com/creold/illustrator-scripts#how-to-run-scripts
    
      *******************************************************************************************
      * WARNING: The script does not support the mixed appearance of characters in a text frame *
      *******************************************************************************************
    
      Release notes:
      0.2.2 Fixed paragraph formatting with soft line breaks
      0.2.1 Added Shift+Enter shortcut to insert soft line break
      0.2 Added option to keep paragraph formatting (experimental)
      0.1 Initial version
    
      Donate (optional):
      If you find this script helpful, you can buy me a coffee
      - via Buymeacoffee: https://www.buymeacoffee.com/aiscripts
      - via Donatty https://donatty.com/sergosokin
      - via DonatePay https://new.donatepay.ru/en/@osokin
      - via YooMoney https://yoomoney.ru/to/410011149615582
    
      NOTICE:
      Tested with Adobe Illustrator CC 2019-2025 (Mac/Win).
      This script is provided "as is" without warranty of any kind.
      Free to use, not for sale
    
      Released under the MIT license
      http://opensource.org/licenses/mit-license.php
    
      Check my other scripts: https://github.com/creold
    */

    //@target illustrator
    app.preferences.setBooleanPreference('ShowExternalJSXWarning', false); // Fix drag and drop a .jsx file

    // Main function
    function main() {
        var SCRIPT = {
            name: 'Multi-edit Text',
            version: 'v0.2.2'
        };

        var CFG = {
            width: 300, // Text area width, px
            height: 240, // Text area height, px
            ph: '<text>', // Content display placeholder
            divider: '\n@@@\n', // Symbol for separating multiple text frames
            softBreak: '@#', // Soft line break char
            coordTolerance: 10, // Object alignment tolerance for sorting
            aiVers: parseFloat(app.version),
            is2020: parseInt(app.version) == 24, // Current AI is CC 2020
            isMac: /mac/i.test($.os)
        };

        var SETTINGS = {
            name: SCRIPT.name.replace(/\s/g, '_') + '_data.json',
            folder: Folder.myDocuments + '/Adobe Scripts/'
        };

        if (!isCorrectEnv('selection:1')) return;

        // INIT DATA
        var tfs = getTextFrames(app.selection);
        if (!tfs.length) {
            alert('找不到文本对象\n请至少选择一个文本对象，然后重试', '脚本错误');
            return;
        }

        var sortedTfs = [].concat(tfs);
        sortByPosition(sortedTfs, CFG.coordTolerance);

        var tfContents = extractContents(tfs, CFG.softBreak);
        var sortedTfContents = extractContents(sortedTfs, CFG.softBreak);

        var placeholder = isEqualContents(tfs, CFG.softBreak) ? tfs[0].contents.replace(/\x03/g, CFG.softBreak) : CFG.ph;

        // DIALOG
        var win = new Window('dialog', SCRIPT.name + ' ' + SCRIPT.version);
        win.orientation = 'row';
        win.alignChildren = ['fill', 'top'];

        var input = win.add('edittext', [0, 0, CFG.width, CFG.height], placeholder, { multiline: true, scrolling: true });
        input.helpTip = '使用 Shift+Enter 插入软换行特殊字符';
        if (CFG.isMac || CFG.aiVers >= 26.4 || CFG.aiVers <= 17) {
            input.active = true;
        }

        // Options & Buttons
        var opt = win.add('group');
        opt.orientation = 'column';
        opt.alignChildren = ['fill', 'center'];

        var isFormat = opt.add('checkbox', undefined, '保持段落格式');
        isFormat.helpTip = '保持段落格式\n文本长度会影响脚本性能';
        var isSeparate = opt.add('checkbox', undefined, '单独编辑');
        isSeparate.helpTip = '单独编辑每个文本框';
        var isSort = opt.add('checkbox', undefined, '按坐标排序');
        isSort.helpTip = '按坐标排序显示文本';
        isSort.enabled = isSeparate.value;
        var isReverse = opt.add('checkbox', undefined, '反向应用');
        isReverse.helpTip = '按相反顺序替换文本框的内容';
        isReverse.enabled = isSeparate.value;

        var cancel, ok;
        if (CFG.isMac) {
            cancel = opt.add('button', undefined, 'Cancel', { name: 'cancel' });
            ok = opt.add('button', undefined, 'OK', { name: 'ok' });
        } else {
            ok = opt.add('button', undefined, '确定', { name: 'ok' });
            cancel = opt.add('button', undefined, '取消', { name: 'cancel' });
        }

        cancel.helpTip = '按 Esc 键关闭';
        ok.helpTip = '按 Enter 键运行';

        var isPreview = opt.add('checkbox', undefined, '预览');

        var copyright = opt.add('statictext', undefined, '访问 Github');
        copyright.justify = 'center';

        loadSettings(SETTINGS);

        // CC 2020 v24.3 crashes when undoing text frame changes
        if (CFG.is2020) {
            isPreview.enabled = false;
            isPreview.helpTip = "由于严重错误，CC 2020禁用预览";
        }

        isFormat.onClick = function () {
            isPreview.enabled = !this.value;
            preview();
        };

        isSeparate.onClick = function () {
            isSort.enabled = this.value;
            isReverse.enabled = this.value;
            input.text = getInputText(placeholder);
            win.update();
            preview();
        };

        isSort.onClick = function () {
            input.text = getInputText(placeholder);
            win.update();
            preview();
        }

        isReverse.onClick = function () {
            input.text = reverseText(input.text, CFG.divider);
            win.update();
            preview();
        }

        input.onChange = input.onChanging = preview;

        isPreview.onClick = preview;

        // Insert soft line break char
        input.addEventListener('keydown', function (kd) {
            var isShift = ScriptUI.environment.keyboardState['shiftKey'];
            if (isShift && kd.keyName === 'Enter') {
                this.textselection = CFG.softBreak;
                kd.preventDefault();
                preview();
            }
        });

        cancel.onClick = win.close;

        ok.onClick = function () {
            if (isPreview.value && isUndo) app.undo();
            ok.text = 'Wait...';
            win.update();
            changeTexts();
            isUndo = false;
            saveSettings(SETTINGS);
            win.close();
        }

        function getInputText(def) {
            var str = (isSort.value ? sortedTfContents : tfContents).join(CFG.divider);
            if (isSeparate.value) {
                return isReverse.value ? reverseText(str, CFG.divider) : str;
            } else {
                return def;
            }
        }

        var isUndo = false;
        function preview() {
            if (CFG.is2020) return;
            try {
                if (isPreview.enabled && isPreview.value) {
                    if (isUndo) app.undo();
                    else isUndo = true;
                    changeTexts();
                    app.redraw();
                } else if (isUndo) {
                    app.undo();
                    app.redraw();
                    isUndo = false;
                }
            } catch (err) { }
        }

        function changeTexts() {
            var tmpPath = app.selection[0].layer.pathItems.add();
            tmpPath.name = 'Remove_Path';

            if (isEmpty(input.text)) return;
            var regex = new RegExp(CFG.softBreak, 'gmi');

            if (isSeparate.value) {
                var srcTfs = [].concat(isSort.value ? sortedTfs : tfs);
                var texts = input.text.replace(regex, '\x03').split(CFG.divider);
                var min = Math.min(srcTfs.length, texts.length);

                for (var i = 0; i < min; i++) {
                    var tf = srcTfs[i];
                    if (tf.contents !== texts[i]) {
                        replaceContent(tf, texts[i], isFormat.value);
                    }
                }
            } else {
                for (var i = 0, len = tfs.length; i < len; i++) {
                    var tf = tfs[i];
                    var str = input.text.replace(/<text>/gi, tfContents[i]).replace(regex, '\x03');
                    if (tf.contents !== str) {
                        replaceContent(tf, str, isFormat.value);
                    }
                }
            }
        }

        win.onClose = function () {
            try {
                if (isUndo) app.undo();
            } catch (err) { }
            try {
                var tmpPath = app.activeDocument.pathItems.getByName('Remove_Path');
                tmpPath.remove();
            } catch (err) { }
        }

        copyright.addEventListener('mousedown', function () {
            openURL('https://github.com/creold');
        });

        /**
         * Save UI options to a file
         *
         * @param {object} prefs - Object containing preferences
         */
        function saveSettings(prefs) {
            if (!Folder(prefs.folder).exists) Folder(prefs.folder).create();
            var f = new File(prefs.folder + prefs.name);
            f.encoding = 'UTF-8';
            f.open('w');
            var pref = {};
            pref.formatting = isFormat.value;
            pref.separated = isSeparate.value;
            pref.sorted = isSort.value;
            pref.reversed = isReverse.value;
            var data = pref.toSource();
            f.write(data);
            f.close();
        }

        /**
         * Load options from a file
         *
         * @param {object} prefs - Object containing preferences
         */
        function loadSettings(prefs) {
            var f = File(prefs.folder + prefs.name);
            if (f.exists) {
                try {
                    f.encoding = 'UTF-8';
                    f.open('r');
                    var json = f.readln();
                    var pref = new Function('return ' + json)();
                    f.close();
                    if (typeof pref != 'undefined') {
                        isFormat.value = pref.formatting;
                        isSeparate.value = pref.separated;
                        isSort.value = pref.sorted;
                        isSort.enabled = pref.separated;
                        isReverse.value = pref.reversed;
                        isReverse.enabled = pref.separated;
                        isPreview.enabled = !pref.formatting;
                        input.text = getInputText(placeholder);
                    }
                } catch (err) { }
            }
        }

        win.center();
        win.show();
    }

    /**
     * Check the script environment
     * 
     * @param {string} List of initial data for verification
     * @returns {boolean} Continue or abort script
     */
    function isCorrectEnv() {
        var args = ['app', 'document'];
        args.push.apply(args, arguments);

        for (var i = 0; i < args.length; i++) {
            var arg = args[i].toString().toLowerCase();
            switch (true) {
                case /app/g.test(arg):
                    if (!/illustrator/i.test(app.name)) {
                        alert('Wrong application\nRun script from Adobe Illustrator', 'Script error');
                        return false;
                    }
                    break;
                case /version/g.test(arg):
                    var rqdVers = parseFloat(arg.split(':')[1]);
                    if (parseFloat(app.version) < rqdVers) {
                        alert('Wrong app version\nSorry, script only works in Illustrator v.' + rqdVers + ' and later', 'Script error');
                        return false;
                    }
                    break;
                case /document/g.test(arg):
                    if (!app.documents.length) {
                        alert('No documents\nOpen a document and try again', 'Script error');
                        return false;
                    }
                    break;
                case /selection/g.test(arg):
                    var rqdLen = parseFloat(arg.split(':')[1]);
                    if (app.selection.length < rqdLen || selection.typename === 'TextRange') {
                        alert('Few objects are selected\nPlease select at least' + rqdLen + ' object(s) and try again', 'Script error');
                        return false;
                    }
                    break;
            }
        }

        return true;
    }

    /**
     * Get an array of TextFrames from a given collection
     * 
     * @param {Array} coll - The collection to search for TextFrames
     * @returns {Array} tfs - An array containing TextFrames found in the collection
     */
    function getTextFrames(coll) {
        var tfs = [];

        for (var i = 0, len = coll.length; i < len; i++) {
            if (/text/i.test(coll[i].typename)) {
                tfs.push(coll[i]);
            } else if (/group/i.test(coll[i].typename)) {
                tfs = tfs.concat(getTextFrames(coll[i].pageItems));
            }
        }

        return tfs;
    }

    /**
     * Sort items based on their position
     * 
     * @param {(Object|Array)} coll - Collection to be sorted
     * @param {number} tolerance - The tolerance within which objects are considered to have the same top position
     */
    function sortByPosition(coll, tolerance) {
        if (arguments.length == 1 || tolerance == undefined) {
            tolerance = 10;
        }

        coll.sort(function (a, b) {
            if (Math.abs(b.top - a.top) <= tolerance) {
                return a.left - b.left;
            }
            return b.top - a.top;
        });
    }

    /**
     * Extract the contents of TextFrames from a given collection
     * 
     * @param {Array} coll - The collection of TextFrames
     * @param {string} softBreak - The soft line break special char
     * @returns {Array} result - An array containing the contents of TextFrames
     */
    function extractContents(coll, softBreak) {
        var result = [];

        for (var i = 0, len = coll.length; i < len; i++) {
            // Replace End of Text (ETX) to line break
            result.push(coll[i].contents.replace(/\x03/g, softBreak));
        }

        return result;
    }

    /**
     * Check if the contents of all TextFrames in the collection are equal
     * 
     * @param {Array} coll - The collection of TextFrames to compare
     * @param {string} softBreak - The soft line break special char
     * @returns {boolean} - Return true if all TextFrames have equal contents, otherwise false
     */
    function isEqualContents(coll, softBreak) {
        var str = coll[0].contents.replace(/\x03/g, softBreak);

        for (var i = 1, len = coll.length; i < len; i++) {
            if (coll[i].contents.replace(/\x03/g, softBreak) !== str) return false;
        }

        return true;
    }

    /**
     * Reverse the order of texts within a string separated by a specified divider
     * @param {string} str - The delimited string to reverse
     * @param {string} divider - The divider used to split
     * @returns {string} str - A reversed string
     */
    function reverseText(str, divider) {
        var tmp = str.split(divider);

        tmp.reverse();
        var str = tmp.join(divider);

        return str;
    }

    /**
     * Check if a string is empty or contains only whitespace characters
     *
     * @param {string} str - The string to check for emptiness
     * @returns {boolean} - True if the string is empty, false otherwise
     */
    function isEmpty(str) {
        return str.replace(/\s/g, '').length == 0;
    }

    /**
     * Replace the content of a text frame and optionally retains the original paragrah appearance
     *
     * @param {Object} tf - The text frame to replace the content
     * @param {string} str - The new content to replace the original text with
     * @param {boolean} isKeepStyle - Determines whether to keep the original paragrah appearance
     */
    function replaceContent(tf, str, isKeepStyle) {
        if (!/text/i.test(tf.typename)) return;

        if (!isKeepStyle) {
            tf.contents = str;
            return;
        }

        var paras = getParagraphs(tf);
        var styles = [];
        // Whitelist of paragraph attributes (short keys)
        var paraKeys = [
            'attributes', 'font', 'color', 'size', 'scale', 'leading', 'tracking', 'baseline', 'rotation',
            'kerning', 'capitalization', 'italics', 'language', 'alignment', 'overprint', 'stroke', 'underline',
            'strikeThrough', 'justification', 'indent', 'space', 'tab', 'romanHanging', 'direction', 'composer'
        ];

        try {
            for (var i = 0; i < paras.length; i++) {
                if (!trim(paras[i].contents).length) continue;
                styles.push(getProps(paras[i], paraKeys));
            }
        } catch (err) { }


        // Replace original text
        tf.contents = str;
        paras = getParagraphs(tf);

        var style = null;
        var idx = 0;

        for (var j = 0; j < paras.length; j++) {
            if (!trim(paras[j].contents).length) continue;
            style = styles[idx] ? styles[idx] : styles[styles.length - 1];
            pasteProps(style, paras[j]);
            idx++;
        }
    }

    /**
     * Remove leading and trailing whitespace from a string
     *
     * @param {string} str - The string to trim
     * @returns {string} str - The trimmed string
     */
    function trim(str) {
        return str.replace(/^\s+|\s+$/g, '');
    }

    /**
     * Collect specified properties from an object
     *
     * @param {Object} obj - The object to get properties from
     * @param {Array} whiteList - An array of property names to collect
     * @returns {Object} props - An object containing the copied properties
     */
    function getProps(obj, whiteList) {
        var props = {};
        var regex = new RegExp(whiteList.join('|'), 'i');

        for (var key in obj) {
            if (!obj.hasOwnProperty(key)) continue;
            if (!regex.test(key)) continue;
            try {
                props[key] = obj[key];
            } catch (err) {
                // Skip undefined properties
            }
        }

        return props;
    }

    /**
     * Paste properties from one object to another
     *
     * @param {Object} props - The object containing properties to paste
     * @param {Object} obj - The object to paste properties into
     */
    function pasteProps(props, obj) {
        for (var key in props) {
            // Fix Illustrator bug with empty text color
            if (/weight/i.test(key) && /nocolor/i.test(props.strokeColor)) {
                obj.strokeWeight = 0;
            } else {
                obj[key] = props[key];
            }
        }
    }

    /**
     * Get valid paragraphs from a text frame without soft line breaks
     * Based on https://community.adobe.com/t5/illustrator-discussions/issue-while-using-force-line-break/td-p/12990331 by m1b
     *
     * @param {Object} obj - The object containing the story
     * @returns {Array} paras - An array of objects representing paragraphs
     */
    function getParagraphs(obj) {
        if (!obj.hasOwnProperty('story')) return;
        // Return native paragraphs
        // because AI older than CC 2018 does not have 'start', 'end' keys in textRanges
        if (parseInt(app.version) < 22) return obj.paragraphs;

        var story = obj.story;
        var txt = story.textRange.contents;
        var regex = /\u000D/g; // Carriage returns
        var lastStart = 0;
        var paras = [];
        var para;

        // Add paragraphs between carriage returns
        regex.lastIndex = 0;
        while ((regex.exec(txt)) !== null) {
            para = story.textRange.textRanges[lastStart];
            para.start = lastStart;
            para.end = regex.lastIndex - 1;
            paras.push(para);
            lastStart = regex.lastIndex;
        }

        // Add last paragraph
        if (regex.lastIndex > 0 && regex.lastIndex <= txt.length - 1) {
            para = story.textRange.textRanges[lastStart];
            para.start = regex.lastIndex;
            para.end = txt.length;
            paras.push(para);
        }

        return paras;
    }

    /**
     * Open a URL in the default web browser
     * 
     * @param {string} url - The URL to open in the web browser
     * @returns {void}
     */
    function openURL(url) {
        var html = new File(Folder.temp.absoluteURI + '/aisLink.html');
        html.open('w');
        var htmlBody = '<html><head><META HTTP-EQUIV=Refresh CONTENT="0; URL=' + url + '"></head><body> <p></body></html>';
        html.write(htmlBody);
        html.close();
        html.execute();
    }

    // Run script
    try {
        main();
    } catch (err) { }
}

// 标注色值
function ColorValue() {
    var doc = app.activeDocument;
    var actionFile = new File("~/Desktop/Set_DeleteUnuseColor.aia");
    try {
        actionFile.remove();
    } catch (e) {

    }
    var sel = doc.selection;
    var swa = doc.swatches;
    var lay = doc.activeLayer;
    var u = 2.834646;
    if (sel.length == 0) {
        alert("请选取标注对象");
    } else if (sel.length > 0 && sel[0].typename == "GroupItem") {
        alert("选取对象请勿包含编组，\n请重新选取");
    } else {
        if (sel.length > 0 && sel[0].typename != "GroupItem") {
            var win = new Window("dialog", "(CJ)Ai_标注色值V2scN", undefined, {
                closeButton: false
            });
            win.spacing = 6;
            win.alignChildren = "left";
            var g1 = win.add("group");
            g1.alignment = "center";
            var rb11 = g1.add("radiobutton", undefined, "基本标注");
            var rb12 = g1.add("radiobutton", undefined, "进阶标注");
            rb11.value = true;
            var cb31 = win.add("checkbox", undefined, "标注于新图层");
            cb31.alignment = "right";
            cb31.value = false;
            var spacePan3 = win.add("panel", [0, 0, undefined, 3], "");
            spacePan3.alignment = "fill";
            var g2 = win.add("group");
            g2.alignment = "left";
            g2.spacing = 5;
            var st21 = g2.add("statictext", undefined, "● 字体大小：");
            var et21 = g2.add("edittext", [0, 0, 30, 21], "3");
            var st22 = g2.add("statictext", undefined, "mm");
            var st23 = win.add("statictext", undefined, "● 增加选取的色票");
            var st24 = win.add("statictext", undefined, "● 移除未使用的色票");
            var st25 = win.add("statictext", undefined, "● 加注四色值(仅供参考)");
            st23.enabled = st24.enabled = st25.enabled = false;
            var light = win.add("group");
            light.alignment = "center";
            light.spacing = 15;
            var spacePan1 = win.add("panel", [0, 0, undefined, 3], "");
            spacePan1.alignment = "fill";
            var exeBtn = win.add("group");
            exeBtn.alignment = "center";
            var okBtn = exeBtn.add("button", [0, 0, 70, 28], "运行", {
                name: "ok"
            });
            var cancelBtn = exeBtn.add("button", [0, 0, 70, 28], "取消", {
                name: "cancel"
            });
            var spacePan2 = win.add("panel", [0, 0, undefined, 3], "");
            spacePan2.alignment = "fill";
            var giSign = win.add("group");
            giSign.spacing = 0;
            giSign.alignment = "center";
            var stSign2 = giSign.add("statictext", undefined, "by calvin530126");
            var arrSelTem = [];
            var cdCMYK = 0;
            var cdSpot = 0;
            for (var j = 0; j < sel.length; j++) {
                if (sel[j].fillColor) {
                    if (sel[j].fillColor.typename == "CMYKColor" && sel[j].fillColor.typename != "SpotColor") {
                        cdCMYK++;
                    } else {
                        if (sel[j].fillColor.typename == "SpotColor" && sel[j].fillColor.typename != "cdSpot") {
                            cdSpot++;
                        }
                    }
                    arrSelTem.push(sel[j]);
                }
            }
            rb11.onClick = function () {
                st23.enabled = st24.enabled = st25.enabled = false;
                app.redraw();
            };
            rb12.onClick = function () {
                st23.enabled = st24.enabled = st25.enabled = true;
                app.redraw();
            };
            okBtn.onClick = function () {
                main();
                doc.selection = null;
                win.close();
            };
            win.show();
            win.center();
        }
    }

    function main() {
        if (rb12.value == true) {
            playAction();
        }
        doc.selection = null;
        if (cb31.value == true) {
            try {
                newLayer = doc.layers.add();
                newLayer.name = "标注图层";
                lay = doc.layers["标注图层"];
            } catch (e) {

            }
        }
        for (var i = 0; i < arrSelTem.length; i++) {
            var selW = Math.round(arrSelTem[i].width);
            var selH = Math.round(arrSelTem[i].height);
            var selL = arrSelTem[i].left;
            var selT = arrSelTem[i].top;
            var selO = arrSelTem[i].opacity / 100;
            if (arrSelTem[i].fillColor.typename == "CMYKColor" && arrSelTem[i].fillColor.typename != "SpotColor") {
                var cmkycolor = arrSelTem[i].fillColor;
                var col = new CMYKColor();
                col.cyan = Math.round(cmkycolor.cyan * selO);
                col.magenta = Math.round(cmkycolor.magenta * selO);
                col.yellow = Math.round(cmkycolor.yellow * selO);
                col.black = Math.round(cmkycolor.black * selO);

                if (col.cyan != 0) { var C = "C" + col.cyan } else { var C = "" }
                if (col.magenta != 0) { var M = "M" + col.magenta } else { var M = "" }
                if (col.yellow != 0) { var Y = "Y" + col.yellow } else { var Y = "" }
                if (col.black != 0) { var K = "K" + col.black } else { var K = "" }

                var colVal = C + M + Y + K;
                var txt = lay.textFrames.add();
                txt.contents = colVal;
                txt.fillColor = true;
                txt.strokeColor = false;
                txt.textRange.characterAttributes.fillColor = col;
            } else {
                if (arrSelTem[i].fillColor.typename == "SpotColor" && arrSelTem[i].fillColor.typename != "CMYKColor") {
                    var spCol = arrSelTem[i].fillColor;
                    var spotColorTint = spCol.tint;
                    var txt = lay.textFrames.add();
                    if (spCol.spot.colorType == ColorModel.SPOT) {
                        var colName = spCol.spot.name;
                        if (rb12.value == true) {
                            var objTem = arrSelTem[i].duplicate(arrSelTem[i], ElementPlacement.PLACEBEFORE);
                            objTem.selected = true;
                            app.executeMenuCommand("Colors8");
                            var cmkyColor = objTem.fillColor;
                            var col = new CMYKColor();
                            col.cyan = Math.round(cmkyColor.cyan * selO);
                            col.magenta = Math.round(cmkyColor.magenta * selO);
                            col.yellow = Math.round(cmkyColor.yellow * selO);
                            col.black = Math.round(cmkyColor.black * selO);

                            if (col.cyan != 0) { var C = "C" + col.cyan } else { var C = "" }
                            if (col.magenta != 0) { var M = "M" + col.magenta } else { var M = "" }
                            if (col.yellow != 0) { var Y = "Y" + col.yellow } else { var Y = "" }
                            if (col.black != 0) { var K = "K" + col.black } else { var K = "" }

                            var colVal = C + M + Y + K;
                            finalContnets = colName + "\n(" + colVal + ")";
                            objTem.remove();
                            if (spotColorTint == 100 && selO == 1) {
                                txt.contents = finalContnets;
                            } else {
                                if (spotColorTint != 100 || selO != 1) {
                                    txt.contents = Math.round(spotColorTint * selO) + "%" + colName + "\n" + "(" + colVal + ")";
                                }
                            }
                        } else {
                            if (rb11.value == true) {
                                finalContnets = colName;
                                if (spotColorTint == 100 && selO == 1) {
                                    txt.contents = colName;
                                } else {
                                    if (spotColorTint != 100 || selO != 1) {
                                        txt.contents = Math.round(spotColorTint * selO) + "%" + colName;
                                    }
                                }
                            }
                        }
                    } else {
                        if (spCol.spot.colorType == ColorModel.PROCESS) {
                            var arr1 = spCol.spot.getInternalColor();
                            if (rb12.value == true) {
                                if (spotColorTint == 100 && selO == 1) {
                                    colName = spCol.spot.name + "\n" + "(" + "C" + Math.round(arr1[0]) + "M" + Math.round(arr1[1]) + "Y" + Math.round(arr1[2]) + "K" + Math.round(arr1[3]) + ")";
                                } else {
                                    if (spotColorTint != 100 || selO != 1) {
                                        var per = Math.round(spotColorTint * selO) / 100;
                                        colName = (per * 100) + "%" + "(" + spCol.spot.name + ")" + "\n(" + "C" + Math.round(arr1[0] * per) + "M" + Math.round(arr1[1] * per) + "Y" + Math.round(arr1[2] * per) + "K" + Math.round(arr1[3] * per) + ")";
                                        txt.contents = colName;
                                    }
                                }
                                txt.contents = colName;
                            } else {
                                if (rb11.value == true) {
                                    if (spotColorTint == 100 && selO == 1) {
                                        colName = spCol.spot.name;
                                    } else {
                                        if (spotColorTint != 100 || selO != 1) {
                                            var per = Math.round(spotColorTint * selO);
                                            colName = per + "%(" + spCol.spot.name + ")";
                                        }
                                    }
                                    txt.contents = colName;
                                }
                            }
                        }
                    }
                    txt.fillColor = true;
                    txt.strokeColor = false;
                    txt.textRange.characterAttributes.fillColor = spCol;
                }
            }
            txt.textRange.characterAttributes.size = Number(et21.text) * u;
            txtW = txt.width;
            txtH = txt.height;
            txt.left = selL;
            txt.top = selT - selH;
        }
    }

    function playAction() {
        var set = "Set_DeleteUnuseColor";
        var action = "Action_DeleteUnuseColor";
        var actionStr = ["/version 3", "/name [ 20", "5365745f44656c657465556e757365436f6c6f72", "]", "/isOpen 1", "/actionCount 1", "/action-1 {", "/name [ 23", "416374696f6e5f44656c657465556e757365436f6c6f72", "]", "/keyIndex 0", "/colorIndex 0", "/isOpen 1", "/eventCount 3", "/event-1 {", "/useRulersIn1stQuadrant 0", "/internalName (ai_plugin_swatches)", "/localizedName [ 6", "e889b2e7a5a8", "]", "/isOpen 0", "/isOn 1", "/hasDialog 0", "/parameterCount 1", "/parameter-1 {", "/key 1835363957", "/showInPalette -1", "/type (enumerated)", "/name [ 27", "e981b8e58f96e585a8e983a8e69caae4bdbfe794a8e889b2e7a5a8", "]", "/value 11", "}", "}", "/event-2 {", "/useRulersIn1stQuadrant 0", "/internalName (ai_plugin_swatches)", "/localizedName [ 6", "e889b2e7a5a8", "]", "/isOpen 0", "/isOn 1", "/hasDialog 1", "/showDialog 0", "/parameterCount 1", "/parameter-1 {", "/key 1835363957", "/showInPalette -1", "/type (enumerated)", "/name [ 12", "e588aae999a4e889b2e7a5a8", "]", "/value 3", "}", "}", "/event-3 {", "/useRulersIn1stQuadrant 0", "/internalName (ai_plugin_swatches)", "/localizedName [ 6", "e889b2e7a5a8", "]", "/isOpen 0", "/isOn 1", "/hasDialog 0", "/parameterCount 2", "/parameter-1 {", "/key 1835363957", "/showInPalette -1", "/type (enumerated)", "/name [ 21", "e5a29ee58aa0e981b8e58f96e79a84e9a18fe889b2", "]", "/value 9", "}", "/parameter-2 {", "/key 1634495605", "/showInPalette -1", "/type (boolean)", "/value 0", "}", "}", "}"].join("\n");
        createAction(actionStr, set);
        try {
            app.loadAction(f_170701);
        } catch (e) {
            alert("尚未指定路径或路径有误或档案不存在，\n请重新选取");
        }
        app.doScript(action, set);
        app.unloadAction(set, "");
        f_170701.remove();

        function createAction(actionStr, set) {
            f_170701 = new File("~/Desktop/" + set + ".aia");
            f_170701.encoding = "UTF-8";
            f_170701.open("w");
            f_170701.write(actionStr);
            f_170701.close();
            f_170701.hidden = true;
        }
    }
}

// 调整尺寸
function ResizeToSize() {
    /*
  ResizeToSize.jsx for Adobe Illustrator
  Description: Resize each selected object to the entered size
  Date: April, 2020
  Modification date: February, 2024
  Author: Sergey Osokin, email: hi@sergosokin.ru

  Installation: https://github.com/creold/illustrator-scripts#how-to-run-scripts

  Release notes:
  0.9.1 Removed input activation on Windows OS below CC v26.4
  0.9 Added Smaller and Random option to Scaling side
  0.8.3 Added new units API for CC 2023 v27.1.1
  0.8.2 Added size correction in large canvas mode
  0.8.1 Fixed input activation in Windows OS
  0.8 Added relative resize option. Minor improvements
  0.7.1 Code refactoring
  0.7 Fixed live preview bug. Minor improvements
  0.6 Added live preview (Shift+P)
  0.5 Added dimensions bounds
  0.4 Correct resize Clipping Mask. Added access key shortcuts
  0.3 Added additional settings
  0.2 Added menu for side selection
  0.1 Initial version

  Donate (optional):
  If you find this script helpful, you can buy me a coffee
  - via Buymeacoffee: https://www.buymeacoffee.com/aiscripts
  - via Donatty https://donatty.com/sergosokin
  - via DonatePay https://new.donatepay.ru/en/@osokin
  - via YooMoney https://yoomoney.ru/to/410011149615582

  NOTICE:
  Tested with Adobe Illustrator CC 2019-2025 (Mac/Win).
  This script is provided "as is" without warranty of any kind.
  Free to use, not for sale

  Released under the MIT license
  http://opensource.org/licenses/mit-license.php

  Check my other scripts: https://github.com/creold
*/

    //@target illustrator
    preferences.setBooleanPreference('ShowExternalJSXWarning', false); // Fix drag and drop a .jsx file

    function main() {
        var SCRIPT = {
            name: 'Resize To Size',
            version: 'v0.9.1'
        },
            CFG = {
                size: 100, // Default size value
                modKey: 'Q', // User modifier key for shortcuts
                maxSize: 16383, // Illustrator canvas, px
                units: getUnits(),
                aiVers: parseFloat(app.version),
                isMac: /mac/i.test($.os),
                isInclStroke: preferences.getBooleanPreference('includeStrokeInBounds'),
                isScaleCorner: preferences.getIntegerPreference('policyForPreservingCorners'),
                isScaleStroke: preferences.getBooleanPreference('scaleLineWeight'),
                isScalePattern: preferences.getBooleanPreference('transformPatterns'),
                refActive: preferences.getIntegerPreference('plugin/Transform/AnchorPoint'),
                refPointsHint: ['Top Left', 'Top', 'Top Right', 'Left', 'Center', 'Right', 'Bottom Left', 'Bottom', 'Bottom Right'],
                sideList: ['W\u0332 宽', 'H\u0332 高', 'L\u0332 大', 'S\u0332 小', 'R\u0332 随机'],
                uiMargins: [10, 15, 10, 10]
            },
            SETTINGS = {
                name: SCRIPT.name.replace(/\s/g, '_') + '_data.json',
                folder: Folder.myDocuments + '/Adobe Scripts/'
            };

        if (!documents.length) {
            alert('Error\n打开文件，然后重试');
            return;
        }

        if (!selection.length || selection.typename == 'TextRange') {
            alert('Error\n请选择至少一个对象');
            return;
        }

        var refPointArr = new Array(9), // Reference point array
            refPointVal = '', // Reference point name
            ratio = 0, // Resize ratio
            isUndo = false
        result = []; // Bad items

        // Scale factor for Large Canvas mode
        CFG.sf = activeDocument.scaleFactor ? activeDocument.scaleFactor : 1;

        // DIALOG
        var win = new Window('dialog', SCRIPT.name + ' ' + SCRIPT.version);
        win.orientation = 'column';

        // Size
        var sizeGrp = win.add('group');
        sizeGrp.alignChildren = 'fill';
        sizeGrp.spacing = 20;

        sizeGrp.add('statictext', undefined, '尺寸, ' + CFG.units + ':');
        var sizeInp = sizeGrp.add('edittext', undefined, CFG.size);
        sizeInp.preferredSize.width = 60;
        if (CFG.isMac || CFG.aiVers >= 26.4 || CFG.aiVers <= 17) {
            sizeInp.active = true;
        }

        var relGrp = sizeGrp.add('group');

        var exacRb = relGrp.add('radiobutton', undefined, 'E\u0332 精确');
        exacRb.alignment = 'bottom';
        exacRb.value = true;
        var deltaRb = relGrp.add('radiobutton', undefined, 'D\u0332 变量');
        deltaRb.alignment = 'bottom';

        // Item bounds
        var bndsPnl = win.add('panel', undefined, '项目尺寸');
        bndsPnl.orientation = 'row';
        bndsPnl.alignChildren = 'fill';
        bndsPnl.margins = CFG.uiMargins;
        bndsPnl.preferredSize.width = 270;

        var vbRb = bndsPnl.add('radiobutton', undefined, 'V\u0332 包含描边'); // Unicode V̲
        vbRb.helpTip = '对象边界框，包括任何笔划宽度。选中“首选项”>“常规”>“使用预览边界”，“视图”>“显示边界框”';
        var gbRb = bndsPnl.add('radiobutton', undefined, 'G\u0332 几何边界'); // Unicode G̲
        gbRb.helpTip = '对象边界框，不包括笔划宽度。取消选中“首选项”>“常规”>“使用预览边界”。';

        CFG.isInclStroke ? vbRb.value = true : gbRb.value = true;

        // Side and reference point
        var sideGrp = win.add('group');

        var sidePnl = sideGrp.add('panel', undefined, '缩放边');
        sidePnl.orientation = 'row';
        sidePnl.bounds = [0, 0, 160, 110];

        // Create scaling side matrix
        var idx = 0;
        var sideArr = [];
        for (var i = 0; i < 3; i++) {
            for (var j = 0; j < 2; j++) {
                if (!CFG.sideList[idx]) break;
                sideArr[idx] = addRadiobutton(sidePnl, j, i, CFG.sideList[idx], true);
                idx++;
            };
        };
        sideArr[0].value = true;

        var refPointPnl = sideGrp.add('panel', undefined, '参考点');
        refPointPnl.orientation = 'row';
        refPointPnl.bounds = [0, 0, 100, 110];

        // Create Reference point matrix
        var idx = 0;
        for (var i = 0; i < 3; i++) {
            for (var j = 0; j < 3; j++) {
                refPointArr[idx] = addRadiobutton(refPointPnl, j, i, CFG.refPointsHint[idx]);
                idx++;
            };
        };
        refPointArr[CFG.refActive].value = true; // Get value from Transform panel

        // Extra options
        var prefs = win.add('panel', undefined, '缩放选项');
        prefs.orientation = 'row';
        prefs.alignChildren = 'fill';
        prefs.margins = CFG.uiMargins;
        prefs.spacing = 20;
        prefs.preferredSize.width = 270;

        var prefsColOne = prefs.add('group');
        prefsColOne.orientation = 'column';
        prefsColOne.alignChildren = 'left';
        prefsColOne.alignment = 'top';

        var isUniform = prefsColOne.add('checkbox', undefined, 'U\u0332 等比缩放'); // Unicode U̲
        isUniform.helpTip = 'Scale proportionally';
        isUniform.value = true;

        if (CFG.aiVers > 16) { // Illustrator CS6 not support Live Shape
            var isCorner = prefsColOne.add('checkbox', undefined, 'C\u0332 缩放圆角'); // Unicode C̲
            isCorner.helpTip = 'Only works with Live Shape';
            isCorner.value = (CFG.isScaleCorner == 1) ? true : false;
        }

        var isStroke = prefsColOne.add('checkbox', undefined, 'O\u0332 缩放描边&效果'); // Unicode S̲
        isStroke.value = CFG.isScaleStroke;

        var prefsColTwo = prefs.add('group');
        prefsColTwo.orientation = 'column';
        prefsColTwo.alignChildren = 'left';
        prefsColTwo.alignment = 'top';

        var isFillPatt = prefsColTwo.add('checkbox', undefined, 'F\u0332 缩放填充'); // Unicode F̲
        isFillPatt.value = CFG.isScalePattern;
        var isStrokePatt = prefsColTwo.add('checkbox', undefined, 'T\u0332 笔划模式'); // Unicode t̲
        isStrokePatt.value = CFG.isScalePattern;

        var hint = win.add('statictext', undefined, '快速访问 ' + CFG.modKey + ' + 带下划线的键/数字');
        hint.justify = 'center';
        hint.enabled = false;

        // Buttons
        var btns = win.add('group');
        btns.alignChildren = 'fill';

        var isPreview = btns.add('checkbox', undefined, 'P\u0332 预览'); // Unicode P̲
        isPreview.alignment = 'center';
        isPreview.value = false;

        var cancel = btns.add('button', undefined, '取消', { name: 'cancel' });
        var ok = btns.add('button', undefined, '确定', { name: 'ok' });

        var copyright = win.add('statictext', undefined, '\u00A9 Sergey Osokin. Visit Github');
        copyright.justify = 'center';

        loadSettings();

        copyright.addEventListener('mousedown', function () {
            openURL('https://github.com/creold');
        });

        // Shortcut listener
        var keysList = new RegExp('^[' + CFG.modKey + 'EDVGWHLSRUCFTOP1-9]$', 'i');
        var keys = {};

        // Block size input
        sizeInp.addEventListener('keydown', function (kd) {
            if (kd.keyName && kd.keyName.match(CFG.modKey))
                keys[kd.keyName] = true;
            if (keys[CFG.modKey])
                kd.preventDefault();
        });

        shiftInputNumValue(sizeInp);

        win.addEventListener('keydown', function (kd) {
            var key = kd.keyName;
            if (!key) return; // non-English layout
            if (keysList.test(key)) keys[kd.keyName] = true;

            if (keys[CFG.modKey]) {
                for (var k in keys) {
                    if (k == 'E') exacRb.notify();
                    if (k == 'D') deltaRb.notify();
                    if (k == 'V') vbRb.notify();
                    if (k.match(/[1-9]/)) refPointArr[k * 1 - 1].notify();
                    if (k == 'G') gbRb.notify();
                    if (k == 'W') sideArr[0].notify();
                    if (k == 'H') sideArr[1].notify();
                    if (k == 'L') sideArr[2].notify();
                    if (k == 'S') sideArr[3].notify();
                    if (k == 'R') sideArr[4].notify();
                    if (k == 'U') isUniform.notify();
                    if (k == 'F') isFillPatt.notify();
                    if (k == 'C' && isCorner) isCorner.notify();
                    if (k == 'T') isStrokePatt.notify();
                    if (k == 'O') isStroke.notify();
                    if (k == 'P') isPreview.notify();
                }
            }
        });

        win.addEventListener('keyup', function (kd) {
            var key = kd.keyName;
            if (key && keysList.test(key)) delete keys[kd.keyName];
        });

        // Preview
        if (isPreview.value) preview();
        sizeInp.onChanging = preview;
        isPreview.onClick = preview;

        // Change relative size
        getItems(relGrp.children).forEach(function (e) {
            e.onClick = preview;
        });

        // Change item bounds
        getItems(bndsPnl.children).forEach(function (e) {
            e.onClick = preview;
        });

        // Change scaling side
        getItems(sideArr).forEach(function (e) {
            e.onClick = preview;
        });

        // Change reference point
        getItems(refPointArr).forEach(function (e) {
            e.onClick = preview;
        });

        // Change extra options
        getItems(prefs.children[0].children).forEach(function (e) {
            e.onClick = preview;
        });

        getItems(prefs.children[1].children).forEach(function (e) {
            e.onClick = preview;
        });
        // End preview

        cancel.onClick = win.close;
        ok.onClick = okClick;

        // Resize preview
        function preview() {
            try {
                if (isPreview.value) {
                    if (isUndo) undo();
                    else isUndo = true;
                    result = start();
                    var aLayer = activeDocument.activeLayer,
                        dummyLayer = activeDocument.layers.add();
                    activeDocument.activeLayer = aLayer;
                    dummyLayer.remove();
                    redraw();
                } else if (isUndo) {
                    undo();
                    redraw();
                    isUndo = false;
                    result = [];
                }
            } catch (e) { }
        }

        // Resize selection
        function start() {
            var items = getItems(selection),
                val = strToNum(sizeInp.text, CFG.size),
                side = 'W',
                failItems = [];

            if (val == 0) val = CFG.size;
            sizeInp.text = val;

            // Check size limit
            var pxVal = convertUnits(val, CFG.units, 'px') / CFG.sf;
            if (pxVal > CFG.maxSize) {
                pxVal = CFG.maxSize;
                sizeInp.text = CFG.sf * convertUnits(CFG.maxSize, 'px', CFG.units);
            }

            // Set transformation side key
            getItems(sideArr).forEach(function (e) {
                if (e.value) {
                    side = e.text.slice(0, 1).toUpperCase();
                    return;
                }
            });

            var isRnd = side === 'R';

            // Set the point to use as anchor, to transform about
            getItems(refPointPnl.children).forEach(function (e, i) {
                if (e.value) {
                    refPointVal = CFG.refPointsHint[i].replace(/\s+/g, '').toUpperCase();
                    return;
                }
            });

            if (CFG.aiVers > 16) {
                preferences.setIntegerPreference('policyForPreservingCorners', isCorner.value ? 1 : 2);
            }

            items.forEach(function (e, i) {
                if (isRnd) {
                    side = Math.random() >= 0.5 ? 'W' : 'H';
                }
                try {
                    var orig = getSize(e, side, vbRb.value),
                        isWidth = orig.isW,
                        stop = 0;

                    while (getSize(e, side, vbRb.value).val.toFixed(4) !== (pxVal + (exacRb.value ? 0 : orig.val)).toFixed(4)) {
                        stop++;
                        ratio = getRatio(e, pxVal, side, isWidth, exacRb.value, vbRb.value, isUniform.value);
                        e.resize(
                            ratio.x, // x
                            ratio.y, // y
                            true, // changePositions
                            isFillPatt.value, // changeFillPatterns
                            true, // changeFillGradients
                            isStrokePatt.value, // changeStrokePattern
                            isStroke.value ? ratio.r : 100, // changeLineWidths
                            Transformation[refPointVal] // scaleAbout
                        );
                        if (stop == 10) break; // Fix infinity looping
                    }
                } catch (err) {
                    failItems.push(e);
                }
            });

            return failItems;
        }

        function okClick() {
            if (!isPreview.value) {
                result = start();
            }
            if (result.length) {
                var isShowFail = confirm('Warning\nSome objects could not be resized. Select them?');
                if (isShowFail) selection = result;
            }
            isUndo = false;
            saveSettings();
            win.close();
        }

        win.onClose = function () {
            try {
                if (isUndo) {
                    redraw();
                    undo();
                }
            } catch (e) { }
            // Restore Scale Corners pref
            preferences.setIntegerPreference('policyForPreservingCorners', CFG.isScaleCorner);
        }

        // Use Up / Down arrow keys (+ Shift) for change value
        function shiftInputNumValue(item) {
            item.addEventListener('keydown', function (kd) {
                var step = ScriptUI.environment.keyboardState['shiftKey'] ? 10 : 1;
                if (kd.keyName == 'Down') {
                    this.text = strToNum(this.text) - step;
                    kd.preventDefault();
                    preview();
                }
                if (kd.keyName == 'Up') {
                    this.text = strToNum(this.text) + step;
                    kd.preventDefault();
                    preview();
                }
            });
        }

        // Save input data to file
        function saveSettings() {
            if (!Folder(SETTINGS.folder).exists) Folder(SETTINGS.folder).create();
            var $file = new File(SETTINGS.folder + SETTINGS.name);
            $file.encoding = 'UTF-8';
            $file.open('w');
            var pref = {};
            pref.size = sizeInp.text;
            pref.exac = relGrp.children[0].value ? 0 : 1;
            pref.bounds = bndsPnl.children[0].value ? 0 : 1;
            getItems(sidePnl.children).forEach(function (e, i) {
                if (e.value) pref.side = i;
            });
            getItems(refPointPnl.children).forEach(function (e, i) {
                if (e.value) pref.point = i;
            });
            pref.uniform = isUniform.value;
            pref.corner = isCorner.value;
            pref.fill = isFillPatt.value;
            pref.stroke = isStrokePatt.value;
            pref.width = isStroke.value;
            pref.preview = isPreview.value;
            var data = pref.toSource();
            $file.write(data);
            $file.close();
        }

        // Load input data from file
        function loadSettings() {
            var $file = File(SETTINGS.folder + SETTINGS.name);
            if ($file.exists) {
                try {
                    $file.encoding = 'UTF-8';
                    $file.open('r');
                    var json = $file.readln();
                    var pref = new Function('return ' + json)();
                    $file.close();
                    if (typeof pref != 'undefined') {
                        sizeInp.text = pref.size;
                        relGrp.children[pref.exac].value = true;
                        bndsPnl.children[pref.bounds].value = true;
                        sidePnl.children[pref.side].value = true;
                        refPointPnl.children[pref.point].value = true;
                        isUniform.value = pref.uniform;
                        isCorner.value = pref.corner;
                        isFillPatt.value = pref.fill;
                        isStrokePatt.value = pref.stroke;
                        isStroke.value = pref.width;
                        isPreview.value = pref.preview;
                    }
                } catch (e) { }
            }
        }

        win.center();
        win.show();
    }

    // Get active document ruler units
    function getUnits() {
        if (!documents.length) return '';
        var key = activeDocument.rulerUnits.toString().replace('RulerUnits.', '');
        switch (key) {
            case 'Pixels': return 'px';
            case 'Points': return 'pt';
            case 'Picas': return 'pc';
            case 'Inches': return 'in';
            case 'Millimeters': return 'mm';
            case 'Centimeters': return 'cm';
            // Added in CC 2023 v27.1.1
            case 'Meters': return 'm';
            case 'Feet': return 'ft';
            case 'FeetInches': return 'ft';
            case 'Yards': return 'yd';
            // Parse new units in CC 2020-2023 if a document is saved
            case 'Unknown':
                var xmp = activeDocument.XMPString;
                if (/stDim:unit/i.test(xmp)) {
                    var units = /<stDim:unit>(.*?)<\/stDim:unit>/g.exec(xmp)[1];
                    if (units == 'Meters') return 'm';
                    if (units == 'Feet') return 'ft';
                    if (units == 'FeetInches') return 'ft';
                    if (units == 'Yards') return 'yd';
                    return 'px';
                }
                break;
            default: return 'px';
        }
    }

    // Convert units of measurement
    function convertUnits(value, currUnits, newUnits) {
        return UnitValue(value, currUnits).as(newUnits);
    }

    // Generate radiobutton
    function addRadiobutton(place, x, y, info, isNamed) {
        var rb = place.add('radiobutton', undefined, isNamed ? info : ''),
            xStep = isNamed ? 74 : 30,
            yStep = 30,
            x0 = 10, y0 = 15,
            dX = isNamed ? 90 : 16,
            dY = 16; // Padding

        x = x0 + xStep * x;
        y = y0 + yStep * y;
        rb.bounds = [x, y, x + dX, y + dY];
        rb.helpTip = info;

        return rb;
    }

    // Get items array
    function getItems(collection) {
        var out = [];
        for (var i = 0, len = collection.length; i < len; i++) {
            out.push(collection[i]);
        }
        return out;
    }

    // Polyfill forEach() for Array
    Array.prototype.forEach = function (callback) {
        for (var i = 0; i < this.length; i++) callback(this[i], i, this);
    }

    // Convert string to number
    function strToNum(str, def) {
        if (arguments.length == 1 || def == undefined) def = 1;
        str = str.replace(/,/g, '.').replace(/[^\d.-]/g, '');
        str = str.split('.');
        str = str[0] ? str[0] + '.' + str.slice(1).join('') : '';
        str = str.substr(0, 1) + str.substr(1).replace(/-/g, '');
        if (isNaN(str) || !str.length) return parseFloat(def);
        else return parseFloat(str);
    }

    // Get current item size
    function getSize(item, side, isVB) {
        var itemB = itemBW = itemBH = 0,
            isW = true, // width > heigth
            size;

        if (isType(item, 'group') && item.clipped) {
            item = getMaskPath(item);
        }

        itemB = isVB ? item.visibleBounds : item.geometricBounds;
        itemBW = itemB[2] - itemB[0]; // width
        itemBH = itemB[1] - itemB[3]; // heigth
        if (itemBH >= itemBW) isW = false;

        switch (side) {
            case 'W':
                size = itemBW;
                break;
            case 'H':
                size = itemBH;
                break;
            case 'S':
                size = Math.min(itemBH, itemBW);
                break;
            case 'L':
                size = Math.max(itemBH, itemBW);
                break;
        }

        return { 'val': size, 'isW': isW };
    }

    // Get clipping mask
    function getMaskPath(group) {
        for (var i = 0, len = group.pageItems.length; i < len; i++) {
            var currItem = group.pageItems[i];
            if (isClippingPath(currItem)) {
                return currItem;
            }
        }
    }

    // Check clipping mask
    function isClippingPath(item) {
        var clipText = (isType(item, 'text') &&
            item.textRange.characterAttributes.fillColor == '[NoColor]' &&
            item.textRange.characterAttributes.strokeColor == '[NoColor]');
        return (isType(item, 'compound') && item.pathItems[0].clipping) ||
            item.clipping || clipText;
    }

    // Check the item typename by short name
    function isType(item, type) {
        var regexp = new RegExp(type, 'i');
        return regexp.test(item.typename);
    }

    // Get resize ratio
    function getRatio(item, newSize, side, isW, isExac, isVB, isUni) {
        var ratio = {},
            wSize = getSize(item, 'W', isVB).val,
            hSize = getSize(item, 'H', isVB).val,
            size = getSize(item, side, isVB).val;

        ratio.x = 100 * (newSize + (isExac ? 0 : wSize)) / wSize;
        ratio.y = 100 * (newSize + (isExac ? 0 : hSize)) / hSize;
        ratio.r = 100 * (newSize + (isExac ? 0 : size)) / size;

        if (!isUni) {
            switch (side) {
                case 'W':
                    ratio.x = ratio.r;
                    ratio.y = 100;
                    break;
                case 'H':
                    ratio.x = 100;
                    ratio.y = ratio.r;
                    break;
                case 'L':
                    if (isW) {
                        ratio.y = 100;
                        ratio.r = ratio.x;
                    } else {
                        ratio.x = 100;
                        ratio.r = ratio.y;
                    }
                    break;
                case 'S':
                    if (isW) {
                        ratio.x = 100;
                        ratio.r = ratio.y;
                    } else {
                        ratio.y = 100;
                        ratio.r = ratio.x;
                    }
                    break;
            }
        } else {
            ratio.x = ratio.r;
            ratio.y = ratio.r;
        }

        return ratio;
    }

    // Open link in browser
    function openURL(url) {
        var html = new File(Folder.temp.absoluteURI + '/aisLink.html');
        html.open('w');
        var htmlBody = '<html><head><META HTTP-EQUIV=Refresh CONTENT="0; URL=' + url + '"></head><body> <p></body></html>';
        html.write(htmlBody);
        html.close();
        html.execute();
    }

    // Run script
    try {
        main();
    } catch (e) { }
}

// 文件输出路径
function SelectPath() {
    var folder = Folder.selectDialog("选择输出路径");
    if (folder) {
        return folder.fsName;
    }
}

// 导出当前文档为JPG
function exportjpgfile(filepath, timeflag) {
    if (app.documents.length > 0) {
        var doc = app.activeDocument;
        if (timeflag) {
            //alert(doc.fullName.fsName);
            var texts = doc.textFrames;
            var date = new Date();
            var year = date.getFullYear();
            var month = String(date.getMonth() + 1);
            var day = String(date.getDate());
            var hour = String(date.getHours());
            var minute = String(date.getMinutes());
            if (month < 10) month = "0" + month;
            if (day < 10) day = "0" + day;
            if (hour < 10) hour = "0" + hour;
            if (minute < 10) minute = "0" + minute;
            var formattedDate = year + "/" + month + "/" + day + " " + hour + ":" + minute;
            for (var i = 0; i < texts.length; i++) {
                if (texts[i].name == "出稿日期") {
                    var parent = texts[i].parent;
                    if (parent.typename === "Layer") {
                        if (parent.visible) {
                            texts[i].contents = formattedDate;
                            var modify = true;
                        }
                    } else if (parent.typename === "GroupItem") {
                        if (parent.layer && parent.layer.visible) {
                            texts[i].contents = formattedDate;
                            var modify = true;
                        }
                    }
                }
            }
        }
        var exportOptions = new ExportOptionsJPEG();
        exportOptions.qualitySetting = 100;
        exportOptions.antiAliasing = true;
        //exportOptions.resolution  = 300;
        exportOptions.horizontalScale = 400;
        exportOptions.verticalScale = 400;
        var file = new File(filepath + ".jpg");
        file.overwrite = true;
        doc.exportFile(file, ExportType.JPEG, exportOptions);
        alert("导出整个文件成功", "提示");
        if (modify) {
            doc.save();
        }
    }
}

// 导出选中对象为JPG
function exportSelectionAsJPG(filepath) {
    function getCombinedBounds(bounds1, bounds2) {
        var left = Math.min(bounds1[0], bounds2[0]);
        var top = Math.max(bounds1[1], bounds2[1]);
        var right = Math.max(bounds1[2], bounds2[2]);
        var bottom = Math.min(bounds1[3], bounds2[3]);
        return [left, top, right, bottom];
    }
    var doc = app.activeDocument;
    var artboards = doc.artboards;
    var abIndex = artboards.getActiveArtboardIndex();
    var ab = artboards[abIndex];
    var selections = doc.selection;
    if (selections.length === 0) {
        alert("没有选择对象！", "提示");
        return;
    }
    var originalBounds = ab.artboardRect;
    var bounds = selections[0].geometricBounds;
    for (var i = 1; i < selections.length; i++) {
        bounds = getCombinedBounds(bounds, selections[i].geometricBounds);
    }
    ab.artboardRect = bounds;
    var exportOptions = new ExportOptionsJPEG();
    exportOptions.qualitySetting = 100;
    exportOptions.antiAliasing = true;
    //exportOptions.resolution  = 300;
    exportOptions.horizontalScale = 400;
    exportOptions.verticalScale = 400;
    exportOptions.artBoardClipping = true;
    var file = new File(filepath + ".jpg");
    file.overwrite = true;
    doc.exportFile(file, ExportType.JPEG, exportOptions);
    ab.artboardRect = originalBounds;
    alert("导出选定区域成功", "提示");
}

// 插入标题
function InsertTitle(filepath) {
    if (app.documents.length > 0) {
        var activeLayer = app.activeDocument.activeLayer;
        var titleDoc = new File(filepath);
        if (titleDoc.exists) {
            activeLayer.groupItems.createFromFile(titleDoc);
        };
    };
}

// 更新标题
function UpdateTitle() {
    if (app.documents.length > 0) {

        var doc = app.activeDocument;
        var filename = removeExtension(doc.name);
        var selectedItems = doc.selection;

        var artboards = doc.artboards;
        var abIndex = artboards.getActiveArtboardIndex();
        var abRect = artboards[abIndex].artboardRect;
        var width = new UnitValue(abRect[2] - abRect[0], "pt").as("mm");
        var height = new UnitValue(abRect[1] - abRect[3], "pt").as("mm");

        function findStringIndex(arr, target) {
            for (var i = 0; i < arr.length; i++) {
                if (arr[i] === target) return i;
            }
            return -1;
        }

        function setProductInfo(item) {
            if (item) {
                switch (item.name) {
                    case '产品名称':
                        if (item.contents == '产品名称') {
                            return filename;
                        } else {
                            return item.contents;
                        }
                        break;
                    case '成品尺寸':
                        if (item.contents == '成品尺寸') {
                            return '';
                        } else {
                            return item.contents;
                        }
                        break;
                    case '展开尺寸':
                        if (item.contents == '展开尺寸') {
                            return width.toFixed(0) + "x" + height.toFixed(0);
                        } else {
                            return item.contents;
                        }
                        break;
                    case '色数':
                        return item.contents;
                        break;
                    case '支数':
                        return item.contents;
                        break;
                    case '光标尺寸':
                        return item.contents;
                        break;
                    case '袋型':
                        return item.contents;
                        break;
                    default:
                        break;
                }
            }
        }

        if (selectedItems.length > 0) {
            for (var i = 0; i < selectedItems.length; i++) {
                var item = selectedItems[i];
                // 检查对象类型
                if (item.typename == "GroupItem") {
                    // 如果是编组，获取编组内的所有子项
                    var groupItems = item.pageItems;
                    for (var j = 0; j < groupItems.length; j++) {
                        var groupItem = groupItems[j];
                        if (groupItem.typename == "TextFrame") {
                            if (groupItem.name == "产品名称") {
                                var ProductNameItem = groupItem;
                            }
                            if (groupItem.name == "成品尺寸") {
                                var ProductSizeItem = groupItem;
                            }
                            if (groupItem.name == "展开尺寸") {
                                var BlankSizeItem = groupItem;
                            }
                            if (groupItem.name == "色数") {
                                var ColorCountItem = groupItem;
                            }
                            if (groupItem.name == "支数") {
                                var PlateCountItem = groupItem;
                            }
                            if (groupItem.name == "光标尺寸") {
                                var CursorSizeItem = groupItem;
                            }
                            if (groupItem.name == "袋型") {
                                var BagTypeItem = groupItem;
                            }
                        }
                    }
                } else if (item.typename == "TextFrame") {
                    // 如果直接选中文字对象，处理该对象
                    if (item.name == "产品名称") {
                        var ProductNameItem = item;
                    }
                    if (item.name == "成品尺寸") {
                        var ProductSizeItem = item;
                    }
                    if (item.name == "展开尺寸") {
                        var BlankSizeItem = item;
                    }
                    if (item.name == "色数") {
                        var ColorCountItem = item;
                    }
                    if (item.name == "支数") {
                        var PlateCountItem = item;
                    }
                    if (item.name == "光标尺寸") {
                        var CursorSizeItem = item;
                    }
                    if (item.name == "袋型") {
                        var BagTypeItem = item;
                    }
                }
            }

            var win = new Window('dialog', '产品信息');
            var ProductNameGP = win.add('group');
            //ProductNameGP.alignChildren = ['fill', 'center'];
            ProductNameGP.add('statictext', undefined, '产品名称：');
            var ProductName = ProductNameGP.add('edittext', undefined, setProductInfo(ProductNameItem));
            ProductName.characters = 25;
            var ProductSizeGP = win.add('group');
            ProductSizeGP.add('statictext', undefined, '成品尺寸：');
            var ProductSize = ProductSizeGP.add('edittext', undefined, setProductInfo(ProductSizeItem));
            ProductSize.characters = 25;
            var BlankSizeGP = win.add('group');
            BlankSizeGP.add('statictext', undefined, '展开尺寸：');
            var BlankSize = BlankSizeGP.add('edittext', undefined, setProductInfo(BlankSizeItem));
            BlankSize.characters = 25;
            var ColorAndPlateGP = win.add('group');
            ColorAndPlateGP.add('statictext', undefined, '总颜色数：');
            var ColorCount = ColorAndPlateGP.add('edittext', undefined, setProductInfo(ColorCountItem));
            ColorCount.characters = 7;
            ColorAndPlateGP.add('statictext', undefined, '版辊支数：');
            var PlateCount = ColorAndPlateGP.add('edittext', undefined, setProductInfo(PlateCountItem));
            PlateCount.characters = 7;
            var CursorAndBagTypeGP = win.add('group');
            CursorAndBagTypeGP.add('statictext', undefined, '光标尺寸：');
            var CursorSize = CursorAndBagTypeGP.add('edittext', undefined, setProductInfo(CursorSizeItem));
            CursorSize.characters = 8;
            var BagTypeList = ['背封袋', '三边封', '拉链袋', '自立袋', '自立拉链', '热切胶条']
            CursorAndBagTypeGP.add('statictext', undefined, '袋型：');
            var BagType = CursorAndBagTypeGP.add('dropdownlist', undefined, BagTypeList);
            //BagType.preferredSize.width = 25;
            BagType.selection = findStringIndex(BagTypeList, setProductInfo(BagTypeItem));

            var btns = win.add('group');
            btns.alignChildren = ['fill', 'center'];
            ok = btns.add('button', undefined, '确定', { name: 'ok' });
            cancel = btns.add('button', undefined, '取消', { name: 'cancel' });

            if (win.show() == true) {
                ProductNameItem.contents = ProductName.text;
                ProductSizeItem.contents = ProductSize.text;
                BlankSizeItem.contents = BlankSize.text;
                ColorCountItem.contents = ColorCount.text;
                PlateCountItem.contents = PlateCount.text;
                CursorSizeItem.contents = CursorSize.text;
                BagTypeItem.contents = BagTypeList[BagType.selection.index];
            }
        } else { alert("请先选择标题栏") }
    }
}

// 输入对话框
function InputBox(prompt, title) {

    var win = new Window('dialog', title);
    var edit = win.add('group');
    edit.alignChildren = ['fill', 'center'];
    edit.add('statictext', undefined, prompt);
    var inputText = edit.add('edittext', undefined, '');
    inputText.characters = 25;
    var btns = win.add('group');
    btns.alignChildren = ['fill', 'center'];
    ok = btns.add('button', undefined, '确定', { name: 'ok' });
    cancel = btns.add('button', undefined, '取消', { name: 'cancel' });

    if (win.show() == true) {
        return inputText.text;
    } else { return false }
}


// 绘制线框
function DrawLine() {
    if (app.documents.length > 0) {
        var res = "palette {text: '绘制线框', alignChildren: 'fill', \
            drawline: Panel {orientation: 'column', alignChildren:'fill', \
                text: '绘制框线', \
                name1: Group {orientation: 'column', alignChildren:'left', \
                    st: StaticText {text:'宽度尺寸列表:'}, \
                    HPoints: EditText {characters: 25, helpTip: '输入尺寸序列，可以使用半角逗号，全角逗号以及空格进行分隔。'} \
                } \
                name2: Group {orientation: 'column', alignChildren:'left', \
                    st: StaticText {text:'高度尺寸列表:'}, \
                    VPoints: EditText {characters: 25, helpTip: '输入尺寸序列，可以使用半角逗号，全角逗号以及空格进行分隔。'} \
                } \
                name3: Group {orientation: 'row', alignment:'fill', \
                    ShowUnits: Checkbox {text:'显示单位', value: 1, alignment:['left','center']}, \
                    st: StaticText {text:'标注字高:', alignment:['right','center']}, \
                    DimFontSize: EditText {characters: 5, helpTip: '标注字体高度', alignment:['right','center']} \
                } \
                name4: Group {orientation: 'row', alignment:'fill', \
                    draw: Button {text: '绘制框线', properties:{ name:'draw' }, alignment:['fill','center']} \
                } \
            } \
        }";

        // 创建窗口并显示
        var win = new Window(res);

        // 设置初始值
        win.drawline.name1.HPoints.text = getPreference('HPoints', '');
        win.drawline.name2.VPoints.text = getPreference('VPoints', '');
        win.drawline.name3.ShowUnits.value = getPreference('ShowUnits', true);
        win.drawline.name3.DimFontSize.text = getPreference('DimFontSize', 18);

        // “绘制框线”按钮点击事件处理函数
        win.drawline.name4.draw.onClick = function () {
            if (validateInput(win.drawline.name1.HPoints.text, '宽度尺寸') && validateInput(win.drawline.name2.VPoints.text, '高度尺寸')) {
                savePreferences();
                var HPointList = win.drawline.name1.HPoints.text.split(/[,，\s]/);
                var VPointList = win.drawline.name2.VPoints.text.split(/[,，\s]/);
                var DimFontSize = win.drawline.name3.DimFontSize.text
                var DimDistance1 = 3 * DimFontSize;
                var DimDistance2 = 1.5 * DimFontSize;

                // 构建要发送到 Illustrator 的 JavaScript 代码
                var code = 'if (app.documents.length > 0) {\n' +
                    '    var doc = app.activeDocument;\n' +
                    '    var activeIndex = doc.artboards.getActiveArtboardIndex();\n' +
                    '    var ab = doc.artboards[activeIndex];\n' +
                    '    var abBounds = ab.artboardRect;\n' +
                    '    var left = abBounds[0];\n' +
                    '    var top = abBounds[1];\n' +
                    '    var blackcolor = new RGBColor;\n' +
                    '    blackcolor.red = 0;\n' +
                    '    blackcolor.green = 0;\n' +
                    '    blackcolor.blue = 0;\n' +
                    '    var sum1 = 0;\n' +
                    '    var sum2 = 0;\n' +
                    '    var PointList1 = [' + HPointList.join(',') + '];\n' +
                    '    var PointList2 = [' + VPointList.join(',') + '];\n' +
                    '    for (var i = 0; i < PointList1.length; i++) {\n' +
                    '        sum1 += mm2pt(Number(PointList1[i]));\n' +
                    '        PointList1[i] = sum1;\n' +
                    '    }\n' +
                    '    for (var i = 0; i < PointList2.length; i++) {\n' +
                    '        sum2 += mm2pt(Number(PointList2[i]));\n' +
                    '        PointList2[i] = sum2;\n' +
                    '    }\n' +
                    '    try {\n' +
                    '        var specsLayer = doc.layers["框线_" + activeIndex];\n' +
                    '        specsLayer.locked = false;\n' +
                    '        specsLayer.remove();\n' +
                    '        var specsLayer = doc.layers.add();\n' +
                    '        specsLayer.name = "框线_" + activeIndex;\n' +
                    '    } catch (err) {\n' +
                    '        var specsLayer = doc.layers.add();\n' +
                    '        specsLayer.name = "框线_" + activeIndex;\n' +
                    '    }\n' +
                    '    var linegroup = new Array();\n' +
                    '    var rect = doc.pathItems.rectangle(top, left, sum1, sum2);\n' +
                    '    rect.strokeColor = blackcolor;\n' +
                    '    rect.strokeDashes = [];\n' +
                    '    rect.filled = false;\n' +
                    '    linegroup.push(rect);\n' +
                    '    var lines = new Array();\n' +
                    '    for (var i = 0; i < PointList1.length - 1; i++) {\n' +
                    '        lines[i] = new Array([left + PointList1[i], top], [left + PointList1[i], top - sum2]);\n' +
                    '    }\n' +
                    '    for (var i = PointList1.length - 1; i < PointList1.length + PointList2.length - 2; i++) {\n' +
                    '        lines[i] = new Array([left, top - PointList2[i - PointList1.length + 1]], [left + sum1, top - PointList2[i - PointList1.length + 1]]);\n' +
                    '    }\n' +
                    '    for (var i = 0; i < lines.length; i++) {\n' +
                    '        var p = doc.pathItems.add();\n' +
                    '        p.setEntirePath(lines[i]);\n' +
                    '        p.strokeColor = blackcolor;\n' +
                    '        p.strokeDashes = [10];\n' +
                    '        p.filled = false;\n' +
                    '        linegroup.push(p);\n' +
                    '    }\n' +
                    '    group(specsLayer, linegroup);\n' +
                    '    specsLayer.locked = true;\n' +
                    '    // 标注尺寸\n' +
                    '    var bd = new Array(left, top, left + sum1, top - sum2);\n' +
                    '    if (PointList1.length > 1) {\n' +
                    '        specSingle(bd, "Top", ' + DimDistance1 + ');\n' +
                    '    }\n' +
                    '    if (PointList2.length > 1) {\n' +
                    '        specSingle(bd, "Left", ' + DimDistance1 + ');\n' +
                    '    }\n' +
                    '    for (var i = 0; i < PointList1.length; i++) {\n' +
                    '        if (i == 0) {\n' +
                    '            specSingle(new Array(left, top, left + PointList1[i], top), "Top", ' + DimDistance2 + ');\n' +
                    '        } else {\n' +
                    '            specSingle(new Array(left + PointList1[i - 1], top, left + PointList1[i], top), "Top", ' + DimDistance2 + ');\n' +
                    '        }\n' +
                    '    }\n' +
                    '    for (var i = 0; i < PointList2.length; i++) {\n' +
                    '        if (i == 0) {\n' +
                    '            specSingle(new Array(left, top, left, top - PointList2[i]), "Left", ' + DimDistance2 + ');\n' +
                    '        } else {\n' +
                    '            specSingle(new Array(left, top - PointList2[i - 1], left, top - PointList2[i]), "Left", ' + DimDistance2 + ');\n' +
                    '        }\n' +
                    '    }\n' +
                    '}\n' +
                    'function mm2pt(v) {\n' +
                    '    v = new UnitValue(v, "mm").as("pt");\n' +
                    '    return v;\n' +
                    '}\n' +
                    'function group(layer, items) {\n' +
                    '    var newGroup = layer.groupItems.add();\n' +
                    '    for (var i = 0; i < items.length; i++) {\n' +
                    '        items[i].move(newGroup, ElementPlacement.PLACEATEND);\n' +
                    '    }\n' +
                    '}\n' +
                    'function specSingle(bound, where, size) {\n' +
                    '    var doc = app.activeDocument;\n' +
                    '    var redcolor = new RGBColor;\n' +
                    '    redcolor.red = 255;\n' +
                    '    redcolor.green = 0;\n' +
                    '    redcolor.blue = 31;\n' +
                    '    var gap = 5;\n' +
                    '    specsLayer.locked = false;\n' +
                    '    var w = bound[2] - bound[0];\n' +
                    '    var h = bound[1] - bound[3];\n' +
                    '    var a = bound[0];\n' +
                    '    var b = bound[2];\n' +
                    '    var c = bound[1];\n' +
                    '    var xy = "x";\n' +
                    '    var dir = 1;\n' +
                    '    switch (where) {\n' +
                    '        case "Top":\n' +
                    '            a = bound[0];\n' +
                    '            b = bound[2];\n' +
                    '            c = bound[1];\n' +
                    '            xy = "x";\n' +
                    '            dir = 1;\n' +
                    '            break;\n' +
                    '        case "Right":\n' +
                    '            a = bound[1];\n' +
                    '            b = bound[3];\n' +
                    '            c = bound[2];\n' +
                    '            xy = "y";\n' +
                    '            dir = 1;\n' +
                    '            break;\n' +
                    '        case "Bottom":\n' +
                    '            a = bound[0];\n' +
                    '            b = bound[2];\n' +
                    '            c = bound[3];\n' +
                    '            xy = "x";\n' +
                    '            dir = -1;\n' +
                    '            break;\n' +
                    '        case "Left":\n' +
                    '            a = bound[1];\n' +
                    '            b = bound[3];\n' +
                    '            c = bound[0];\n' +
                    '            xy = "y";\n' +
                    '            dir = -1;\n' +
                    '            break;\n' +
                    '    }\n' +
                    '    var lines = new Array();\n' +
                    '    if (xy == "x") {\n' +
                    '        lines[0] = new Array([a, c + (gap) * dir]);\n' +
                    '        lines[0].push([a, c + (gap + size) * dir]);\n' +
                    '        lines[1] = new Array([b, c + (gap) * dir]);\n' +
                    '        lines[1].push([b, c + (gap + size) * dir]);\n' +
                    '        lines[2] = new Array([a, c + (gap + size - 10) * dir]);\n' +
                    '        lines[2].push([b, c + (gap + size - 10) * dir]);\n' +
                    '        var t = specLabel(w, (a + b) / 2, (size - gap), redcolor);\n' +
                    '        if (where == "Top") {\n' +
                    '            t.top += c + t.height;\n' +
                    '        } else {\n' +
                    '            t.top -= t.height;\n' +
                    '        }\n' +
                    '        t.left -= t.width / 2;\n' +
                    '    } else {\n' +
                    '        lines[0] = new Array([c + (gap) * dir, a]);\n' +
                    '        lines[0].push([c + (gap + size) * dir, a]);\n' +
                    '        lines[1] = new Array([c + (gap) * dir, b]);\n' +
                    '        lines[1].push([c + (gap + size) * dir, b]);\n' +
                    '        lines[2] = new Array([c + (gap + size - 10) * dir, a]);\n' +
                    '        lines[2].push([c + (gap + size - 10) * dir, b]);\n' +
                    '        var t = specLabel(h, (gap - size), (a + b) / 2, redcolor);\n' +
                    '        if (where == "Left") {\n' +
                    '            t.left -= t.width / 2 - c;\n' +
                    '        } else {\n' +
                    '            t.left += size;\n' +
                    '        }\n' +
                    '        t.top += t.height / 2;\n' +
                    '        t.rotate(90);\n' +
                    '        t.left -= t.width / 2;\n' +
                    '    }\n' +
                    '    var specgroup = new Array(t);\n' +
                    '    for (var i = 0; i < lines.length; i++) {\n' +
                    '        var p = doc.pathItems.add();\n' +
                    '        p.setEntirePath(lines[i]);\n' +
                    '        p.strokeColor = redcolor;\n' +
                    '        specgroup.push(p);\n' +
                    '    }\n' +
                    '    group(specsLayer, specgroup);\n' +
                    '    specsLayer.locked = true;\n' +
                    '}\n' +
                    'function specLabel(val, x, y, color) {\n' +
                    '    var doc = app.activeDocument;\n' +
                    '    var decimals = 1;\n' +
                    '    var t = doc.textFrames.add();\n' +
                    '    t.textRange.characterAttributes.size = ' + DimFontSize + ';\n' +
                    '    t.textRange.characterAttributes.textFont = app.textFonts.getByName("SimHei");\n' +
                    '    t.textRange.characterAttributes.alignment = StyleRunAlignmentType.center;\n' +
                    '    t.textRange.characterAttributes.fillColor = color;\n' +
                    '    var displayUnitsLabel = ' + win.drawline.name3.ShowUnits.value + ';\n' +
                    '    var v = val;\n' +
                    '    var unitsLabel = "";\n' +
                    '    switch (doc.rulerUnits) {\n' +
                    '        case RulerUnits.Picas:\n' +
                    '            v = new UnitValue(v, "pt").as("pc");\n' +
                    '            var vd = v - Math.floor(v);\n' +
                    '            vd = 12 * vd;\n' +
                    '            v = Math.floor(v) + "p" + vd.toFixed(decimals);\n' +
                    '            break;\n' +
                    '        case RulerUnits.Inches:\n' +
                    '            v = new UnitValue(v, "pt").as("in");\n' +
                    '            v = parseFloat(v.toFixed(decimals));\n' +
                    '            unitsLabel = "in";\n' +
                    '            break;\n' +
                    '        case RulerUnits.Millimeters:\n' +
                    '            v = new UnitValue(v, "pt").as("mm");\n' +
                    '            v = parseFloat(v.toFixed(decimals));\n' +
                    '            unitsLabel = "mm";\n' +
                    '            break;\n' +
                    '        case RulerUnits.Centimeters:\n' +
                    '            v = new UnitValue(v, "pt").as("cm");\n' +
                    '            v = parseFloat(v.toFixed(decimals));\n' +
                    '            unitsLabel = "cm";\n' +
                    '            break;\n' +
                    '        case RulerUnits.Pixels:\n' +
                    '            v = new UnitValue(v, "pt").as("px");\n' +
                    '            v = parseFloat(v.toFixed(decimals));\n' +
                    '            unitsLabel = "px";\n' +
                    '            break;\n' +
                    '        default:\n' +
                    '            v = new UnitValue(v, "pt").as("pt");\n' +
                    '            v = parseFloat(v.toFixed(decimals));\n' +
                    '            unitsLabel = "pt";\n' +
                    '    }\n' +
                    '    if (displayUnitsLabel) {\n' +
                    '        t.contents = v + unitsLabel;\n' +
                    '        if (t.width > mm2pt(v)) {\n' +
                    '            t.contents = v;\n' +
                    '        }\n' +
                    '    } else {\n' +
                    '        t.contents = v;\n' +
                    '    }\n' +
                    '    t.top = y;\n' +
                    '    t.left = x;\n' +
                    '    return t;\n' +
                    '}';
                // 发送代码到 Illustrator
                buildMsg(code);
            }
        };

        win.center();
        win.show();

        // 保存偏好设置
        function savePreferences() {
            app.preferences['HPoints'] = win.drawline.name1.HPoints.text;
            app.preferences['VPoints'] = win.drawline.name2.VPoints.text;
            app.preferences['ShowUnits'] = win.drawline.name3.ShowUnits.value;
            app.preferences['DimFontSize'] = win.drawline.name3.DimFontSize.text;
        }

        // 获取偏好设置
        function getPreference(key, defaultValue) {
            var preference = app.preferences[key];
            if (preference == undefined) {
                return defaultValue;
            }
            return preference;
        }

        // 输入验证
        function validateInput(input, fieldName) {
            // 正则表达式：只允许数字，小数点，英文逗号和中文逗号
            var regex = /^[0-9\.,，\s]+$/;
            var checknum;
            var List = input.split(/[,，\s]/);
            for (var i = 0; i < List.length; i++) {
                if (List[i] == 0) {
                    checknum = true;
                }
            }

            if (!regex.test(input)) {
                alert("输入的 " + fieldName + " 为空或含有非法字符。请仅使用数字和逗号。", "提示");
                return false;
            } else if (checknum) {
                alert("输入的 " + fieldName + " 不能包含 0 。", "提示");
                return false;
            }
            return true;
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
    }
}

// 阵列复制主函数
function ArrayDuplicate() {
    var SCRIPT_TITLE = "阵列复制";
    var SCRIPT_VERSION = "";
    var the_sel = new Array();
    var RULERS_WERE_CHANGED = false;
    var DIALOG_OLD = false;
    var T_VALUE = false;
    var B_VALUE = false;
    var L_VALUE = false;
    var R_VALUE = false;
    var TL_VALUE = false;
    var TR_VALUE = false;
    var BL_VALUE = false;
    var BR_VALUE = false;
    var CC_VALUE = true;
    var GEO_BOUNDS_VALUE = true;
    var VIZ_BOUNDS_VALUE = false;
    var REL_C_VALUE = true;
    //var H_UNITS_TEXT = "??";
    //var V_UNITS_TEXT = "??";
    var ACTIVE_UNITS = "mm";
    var ACTIVE_UNITS_VALUE = 0;
    //var UNITS_DROP_SELECTION = 0;
    var COPY_BUTTON_VALUE = getPreference('COPY_BUTTON_VALUE', true);
    var H_STEP = 1;
    var V_STEP = 1;
    var P_S = "+0";
    var M_S = "-0";
    var V_STEP_TEXT = getPreference('V_STEP', "+0");
    var H_STEP_TEXT = getPreference('H_STEP', "+0");
    var N_STEP = getPreference('STEPS', 1);
    var N_STEP_DONE = 0;
    var BOUNDS_BY_CLIP_VALUE = false;
    var CLIP = false;
    //var exit_if_guide = false;
    var exit_if_error = false;
    var exit_if_bad_input = false;
    var OBJ_TO_MOVE = new Array();
    var NO_CLIP_OBJECTS_AND_MASKS = new Array();
    var OBJ_NO_CLIP_TO_SHOW = new Array();
    var AFTER_DOT = 3;
    var NO_DOCS = false;
    main();
    if (!NO_DOCS) {
        MAKE_SELECTION(OBJ_TO_MOVE);
    }

    function main() {
        if (CHECK_SELECTION()) {
            DIMENSIONS();
            if (exit_if_error) {
                alert("不能这样做!\n有可能的选择是不正确的...");
                return;
            }
            DIALOG();
            if (exit_if_error) {
                alert("不能这样做!");
                return;
            }
            if (exit_if_bad_input) {
                alert("错误的数字输入!");
                return;
            }
        }
        return;
    }

    // 保存偏好设置
    function savePreferences() {
        app.preferences['COPY_BUTTON_VALUE'] = COPY_BUTTON.value;
        app.preferences['STEPS'] = STEPS.text;
        app.preferences['H_STEP'] = H_STEP.text;
        app.preferences['V_STEP'] = V_STEP.text;
    }

    // 获取偏好设置
    function getPreference(key, defaultValue) {
        var preference = app.preferences[key];
        if (preference == undefined) {
            return defaultValue;
        }
        return preference;
    }

    function CHECK_SELECTION() {
        N_doc = app.documents.length;
        if (N_doc < 1) {
            alert("文档没有打开!");
            NO_DOCS = true;
            return false;
        }
        AD = app.activeDocument;
        AL = AD.activeLayer;
        the_sel = AD.selection;
        N_sel = the_sel.length;
        if (N_sel == 0) {
            alert("没有选择对象!");
            return false;
        }
        OBJ_TO_MOVE = the_sel;
        if (GUIDES_IN_SELECTION()) {
            alert("有一些选定的参考线!\n无法处理!");
            return false;
        }
        var WHITE_ARROW = false;
        for (var i = 0; i < N_sel; i += 1) {
            if (SELECTED_IN_GROUP(the_sel[i])) {
                WHITE_ARROW = true;
            }
        }
        if (WHITE_ARROW) {
            if (
                !confirm(
                    "白色箭头（直接选择工具）用于选择对象。 在这种情况下优选黑色箭头（选择工具）.\n仍然继续?"
                )
            ) {
                return false;
            }
        }
        APP_VERSION = parseInt(app.version);
        if (APP_VERSION > 13) {
            BOUNDS_BY_CLIP_VALUE = true;
        }
        ACTIVE_UNITS = "mm";
        ACTIVE_UNITS_VALUE = 0;
        var AD_units = app.activeDocument.rulerUnits;
        if (AD_units == RulerUnits.Millimeters) {
            ACTIVE_UNITS = "mm";
            ACTIVE_UNITS_VALUE = 0;
        }
        if (AD_units == RulerUnits.Centimeters) {
            ACTIVE_UNITS = "cm";
            ACTIVE_UNITS_VALUE = 1;
        }
        if (AD_units == RulerUnits.Points) {
            ACTIVE_UNITS = "pt";
            ACTIVE_UNITS_VALUE = 2;
        }
        if (AD_units == RulerUnits.Inches) {
            ACTIVE_UNITS = "in";
            ACTIVE_UNITS_VALUE = 3;
            AFTER_DOT = 4;
        }
        if (AD_units == RulerUnits.Pixels) {
            ACTIVE_UNITS = "px";
            ACTIVE_UNITS_VALUE = 4;
        }
        return true;
    }

    function GET_ACTIVE_UNITS(N) {
        if (N == 0) {
            return "mm";
        }
        if (N == 1) {
            return "cm";
        }
        if (N == 2) {
            return "pt";
        }
        if (N == 3) {
            return "in";
        }
        if (N == 4) {
            return "px";
        }
        return "??";
    }

    function GET_UNITS_SELECTION(u) {
        if (u == "mm") {
            return 0;
        }
        if (u == "cm") {
            return 1;
        }
        if (u == "pt") {
            return 2;
        }
        if (u == "in") {
            return 3;
        }
        if (u == "px") {
            return 4;
        }
    }

    function GUIDES_IN_SELECTION() {
        function GUIDES_INSIDE(the_obj) {
            if (IS_GUIDE(the_obj)) {
                return true;
            }
            try {
                for (var i = 0; i < the_obj.pageItems.length; i += 1) {
                    if (GUIDES_INSIDE(the_obj.pageItems[i])) {
                        return true;
                    }
                }
            } catch (error) { }
            return false;
        }
        for (var i = 0; i < the_sel.length; i += 1) {
            if (GUIDES_INSIDE(the_sel[i])) {
                return true;
            }
        }
        return false;
    }

    function DIALOG() {
        dialog_main = new Window("dialog");
        if (DIALOG_OLD) {
            dialog_main.location = dialog_main_bounds;
            try {
                ACTIVE_UNITS_VALUE = GET_UNITS_SELECTION(ACTIVE_UNITS);
                ACTIVE_UNITS = GET_ACTIVE_UNITS(ACTIVE_UNITS_VALUE);
                if (ACTIVE_UNITS_VALUE == 3) {
                    AFTER_DOT = 4;
                } else {
                    AFTER_DOT = 3;
                }
            } catch (error) { }
        }
        dialog_main.text = SCRIPT_TITLE + SCRIPT_VERSION;
        dialog_main.orientation = "column";
        var top_group = dialog_main.add("group");
        top_group.alignChildren = "top";
        top_group.orientation = "row";
        var dir_group = top_group.add("group");
        dir_group.orientation = "column";
        dir_group.alignChildren = "left";
        var dir_pan = dir_group.add("panel");
        dir_pan.bounds = [0, 0, 100, 100];
        var dir_dx = 30;
        var dir_dy = 30;
        var dir_x0 = 8;
        var dir_y0 = 3;

        function RB_xy(x, y) {
            var the_rb = dir_pan.add("radiobutton");
            var d = 30;
            the_rb.bounds = [x, y, x + d, y + d];
            the_rb.onClick = BOUNDS_ON_CLICK;
            return the_rb;
        }
        var TL = RB_xy(dir_x0, dir_y0);
        TL.value = TL_VALUE;
        var T = RB_xy(dir_x0 + dir_dx, dir_y0);
        T.value = T_VALUE;
        var TR = RB_xy(dir_x0 + dir_dx * 2, dir_y0);
        TR.value = TR_VALUE;
        dir_y0 = dir_y0 + dir_dy;
        var L = RB_xy(dir_x0, dir_y0);
        L.value = L_VALUE;
        var C = RB_xy(dir_x0 + dir_dx, dir_y0);
        C.value = CC_VALUE;
        var R = RB_xy(dir_x0 + dir_dx * 2, dir_y0);
        R.value = R_VALUE;
        dir_y0 = dir_y0 + dir_dy;
        var BL = RB_xy(dir_x0, dir_y0);
        BL.value = BL_VALUE;
        var B = RB_xy(dir_x0 + dir_dx, dir_y0);
        B.value = B_VALUE;
        var BR = RB_xy(dir_x0 + dir_dx * 2, dir_y0);
        BR.value = BR_VALUE;
        REL_C = dir_group.add("checkbox");
        REL_C.text = "相对中心";
        REL_C.value = REL_C_VALUE;
        REL_C.onClick = BOUNDS_ON_CLICK;
        COPY_BUTTON = dir_group.add("checkbox");
        COPY_BUTTON.text = "复制对象";
        COPY_BUTTON.value = COPY_BUTTON_VALUE;
        var OPT_GROUP = top_group.add("panel");
        OPT_GROUP.orientation = "column";
        OPT_GROUP.alignChildren = "center";
        var TOP_GROUP = OPT_GROUP.add("group");
        TOP_GROUP.orientation = "row";
        TOP_GROUP.alignChildren = "top";
        var OPT_COLUMN_1 = TOP_GROUP.add("group");
        OPT_COLUMN_1.orientation = "column";
        OPT_COLUMN_1.alignChildren = "left";
        var BOUNDS_GROUP = OPT_COLUMN_1.add("group");
        BOUNDS_GROUP.orientation = "column";
        BOUNDS_GROUP.alignChildren = "left";
        GEO_BOUNDS = BOUNDS_GROUP.add("radiobutton");
        GEO_BOUNDS.text = "几何边缘";
        GEO_BOUNDS.value = GEO_BOUNDS_VALUE;
        GEO_BOUNDS.onClick = BOUNDS_ON_CLICK;
        VIZ_BOUNDS = BOUNDS_GROUP.add("radiobutton");
        VIZ_BOUNDS.text = "轮廓边缘";
        VIZ_BOUNDS.value = VIZ_BOUNDS_VALUE;
        VIZ_BOUNDS.onClick = BOUNDS_ON_CLICK;
        BOUNDS_BY_CLIP = OPT_COLUMN_1.add("checkbox");
        BOUNDS_BY_CLIP.text = "考虑剪贴蒙版";
        BOUNDS_BY_CLIP.value = BOUNDS_BY_CLIP_VALUE;
        BOUNDS_BY_CLIP.onClick = DIR_ON_CHANGE;
        BOUNDS_BY_CLIP.visible = CLIP;

        function TEXT(obj, text_type, the_text, len) {
            var T = obj.add(text_type);
            T.text = the_text;
            T.size = [len, 16];
            return T;
        }
        var COORD_GROUP = OPT_COLUMN_1.add("group");
        COORD_GROUP.orientation = "row";
        var COORD_GROUP_1 = COORD_GROUP.add("group");
        COORD_GROUP_1.orientation = "column";
        COORD_GROUP_1.alignChildren = "left";
        H_NUM = TEXT(COORD_GROUP_1, "statictext", " ", 90);
        V_NUM = TEXT(COORD_GROUP_1, "statictext", " ", 90);
        var OPT_COLUMN_2 = TOP_GROUP.add("group");
        OPT_COLUMN_2.orientation = "column";
        OPT_COLUMN_2.alignChildren = "right";
        var STEPS_GROUP = OPT_COLUMN_2.add("group");
        STEPS_GROUP.orientation = "column";
        STEPS_GROUP.alignChildren = "left";
        var STEP_INPUT = STEPS_GROUP.add("group");
        STEP_INPUT.orientation = "row";
        //var STEPS_TEXT = TEXT(STEP_INPUT, "statictext", "数量:", 40);
        TEXT(STEP_INPUT, "statictext", "数量:", 40);
        STEPS = TEXT(STEP_INPUT, "edittext", N_STEP.toString(), 30);
        var STEP_DONE = STEPS_GROUP.add("group");
        STEP_DONE.orientation = "row";
        //var N_S_DONE = TEXT(STEP_DONE, "statictext", "完成:    " + N_STEP_DONE.toString(), 70);
        TEXT(STEP_DONE, "statictext", "完成:    " + N_STEP_DONE.toString(), 70);
        var UNITS_GROUP = STEPS_GROUP.add("group");
        UNITS_GROUP.orientation = "row";
        //var UNITS_TEXT = TEXT(UNITS_GROUP, "statictext", "单位:", 40);
        TEXT(UNITS_GROUP, "statictext", "单位:", 40);
        UNITS_DROP = UNITS_GROUP.add("dropdownlist");
        UNITS_DROP.add("item", "mm");
        UNITS_DROP.add("item", "cm");
        UNITS_DROP.add("item", "pt");
        UNITS_DROP.add("item", "in");
        UNITS_DROP.add("item", "px");
        UNITS_DROP.selection = ACTIVE_UNITS_VALUE;
        UNITS_DROP.onChange = BOUNDS_ON_CLICK;
        var COORD_GROUP_2 = OPT_COLUMN_2.add("group");
        COORD_GROUP_2.orientation = "column";
        COORD_GROUP_2.alignChildren = "left";
        var H_GROUP = COORD_GROUP_2.add("group");
        H_GROUP.orientation = "row";
        H_GROUP.alignChildren = "top";
        //var dX_TEXT = TEXT(H_GROUP, "statictext", "dX:", 20);
        TEXT(H_GROUP, "statictext", "dX:", 20);
        H_STEP = TEXT(H_GROUP, "edittext", H_STEP_TEXT, 60);
        var V_GROUP = COORD_GROUP_2.add("group");
        V_GROUP.orientation = "row";
        V_GROUP.alignChildren = "top";
        //var dY_TEXT = TEXT(V_GROUP, "statictext", "dY:", 20);
        TEXT(V_GROUP, "statictext", "dY:", 20);
        V_STEP = TEXT(V_GROUP, "edittext", V_STEP_TEXT, 60);
        BOUNDS_ON_CLICK();
        var OK_group = OPT_GROUP.add("group");
        OK_group.orientation = "row";
        // var okBtn = OK_group.add("button", undefined, "确认", {name: "OK", });
        // var cancelBtn = OK_group.add("button", undefined, "取消", {name: "Cancel", });
        OK_group.add("button", undefined, "确认", { name: "OK", });
        OK_group.add("button", undefined, "取消", { name: "Cancel", });

        function MOVE() {
            DIALOG_OLD = true;
            COPY_BUTTON_VALUE = COPY_BUTTON.value;
            DUPLICATE = COPY_BUTTON_VALUE;
            REL_C_VALUE = REL_C.value;
            GEO_BOUNDS_VALUE = GEO_BOUNDS.value;
            VIZ_BOUNDS_VALUE = VIZ_BOUNDS.value;
            N_STEP = parseInt(GET_NUMBER(STEPS.text));
            if (exit_if_bad_input) {
                return;
            }
            if (N_STEP < 1) {
                alert('警告:\n错误的步骤! 该 "1" 指定!');
                N_STEP = 1;
            }
            for (var st = 1; st <= N_STEP; st += 1) {
                H_STEP_TEXT = H_STEP.text;
                V_STEP_TEXT = V_STEP.text;
                var D_H_X = TEXT_TO_POINTS(H_STEP_TEXT);
                if (exit_if_bad_input) {
                    return;
                }
                var D_V_Y = TEXT_TO_POINTS(V_STEP_TEXT);
                if (exit_if_bad_input) {
                    return;
                }
                if (REL_C_VALUE) {
                    D_H_X = H + D_H_X;
                    D_V_Y = V + D_V_Y;
                }
                var the_obj = new Array();
                the_obj = OBJ_TO_MOVE;
                OBJ_TO_MOVE = OBJ_TO_MOVE.slice(0, 0);
                DESELECT_ALL();
                for (var i = 0; i < the_obj.length; i += 1) {
                    var NO_DUP = false;
                    if (DUPLICATE) {
                        if (MASK_ONLY_SELECTED(the_obj[i])) {
                            D = the_obj[i].parent.duplicate();
                            try {
                                for (var r = D.pageItems.length - 1; r >= 1; r--) {
                                    D.pageItems[r].remove();
                                }
                            } catch (error) { }
                        }
                        if (SELECTED_IN_CLIP(the_obj[i])) {
                            var the_par = the_obj[i].parent;
                            for (var k = 0; k < the_par.pageItems.length; k += 1) {
                                if (the_par.pageItems[k] == the_obj[i]) {
                                    IND = k;
                                    break;
                                }
                            }
                            D = the_obj[i].parent.duplicate();
                            var D2 = D.pageItems[IND];
                            try {
                                for (var r = D.pageItems.length - 1; r >= 0; r--) {
                                    if (D.pageItems[r] == D2) {
                                        continue;
                                    }
                                    D.pageItems[r].remove();
                                }
                            } catch (error) { }
                            D = D2;
                        }
                        if (
                            !MASK_ONLY_SELECTED(the_obj[i]) &&
                            !SELECTED_IN_CLIP(the_obj[i])
                        ) {
                            D = the_obj[i].duplicate();
                        }
                    } else {
                        D = the_obj[i];
                    }
                    try {
                        if (D_H_X != 0 || D_V_Y != 0) {
                            var moveMatrix = new Matrix();
                            moveMatrix = app.getTranslationMatrix(D_H_X, D_V_Y);
                            D.transform(moveMatrix);
                            app.redraw();
                        }
                    } catch (error) {
                        exit_if_error = true;
                        return;
                    }
                    OBJ_TO_MOVE.push(D);
                }
                DIMENSIONS();
                if (BOUNDS_BY_CLIP.value) {
                    MAKE_SELECTION(OBJ_NO_CLIP_TO_SHOW);
                }
                if (!BOUNDS_BY_CLIP.value) {
                    MAKE_SELECTION(OBJ_TO_MOVE);
                }
                N_STEP_DONE = N_STEP_DONE + 1;
            }
            BOUNDS_ON_CLICK();
            DIALOG();
            return;
        }

        function DIR_ON_CHANGE() {
            if (TL.value) {
                H_STEP_TEXT = M_S;
                V_STEP_TEXT = P_S;
            }
            if (T.value) {
                H_STEP_TEXT = P_S;
                V_STEP_TEXT = P_S;
            }
            if (TR.value) {
                H_STEP_TEXT = P_S;
                V_STEP_TEXT = P_S;
            }
            if (L.value) {
                H_STEP_TEXT = M_S;
                V_STEP_TEXT = M_S;
            }
            if (C.value) {
                H_STEP_TEXT = P_S;
                V_STEP_TEXT = P_S;
            }
            if (R.value) {
                H_STEP_TEXT = P_S;
                V_STEP_TEXT = P_S;
            }
            if (BL.value) {
                H_STEP_TEXT = M_S;
                V_STEP_TEXT = M_S;
            }
            if (B.value) {
                H_STEP_TEXT = P_S;
                V_STEP_TEXT = M_S;
            }
            if (BR.value) {
                H_STEP_TEXT = P_S;
                V_STEP_TEXT = M_S;
            }
            H_STEP.text = H_STEP_TEXT;
            V_STEP.text = V_STEP_TEXT;
            T_VALUE = T.value;
            B_VALUE = B.value;
            L_VALUE = L.value;
            R_VALUE = R.value;
            TL_VALUE = TL.value;
            TR_VALUE = TR.value;
            BL_VALUE = BL.value;
            BR_VALUE = BR.value;
            CC_VALUE = C.value;
            if (BOUNDS_BY_CLIP.value != BOUNDS_BY_CLIP_VALUE) {
                if (BOUNDS_BY_CLIP.value) {
                    MAKE_SELECTION(OBJ_NO_CLIP_TO_SHOW);
                }
                if (!BOUNDS_BY_CLIP.value) {
                    MAKE_SELECTION(OBJ_TO_MOVE);
                }
                BOUNDS_ON_CLICK();
            }
            BOUNDS_BY_CLIP_VALUE = BOUNDS_BY_CLIP.value;
            return;
        }

        function BOUNDS_ON_CLICK() {
            try {
                if (UNITS_DROP.selection != ACTIVE_UNITS_VALUE) {
                    ACTIVE_UNITS_VALUE = UNITS_DROP.selection;
                    ACTIVE_UNITS = GET_ACTIVE_UNITS(ACTIVE_UNITS_VALUE);
                    if (ACTIVE_UNITS_VALUE == 3) {
                        AFTER_DOT = 4;
                    } else {
                        AFTER_DOT = 3;
                    }
                }
            } catch (error) {
                ACTIVE_UNITS_VALUE = GET_UNITS_SELECTION(ACTIVE_UNITS);
                ACTIVE_UNITS = GET_ACTIVE_UNITS(ACTIVE_UNITS_VALUE);
                UNITS_DROP.selection = ACTIVE_UNITS_VALUE;
                if (ACTIVE_UNITS_VALUE == 3) {
                    AFTER_DOT = 4;
                } else {
                    AFTER_DOT = 3;
                }
            }
            if (BOUNDS_BY_CLIP.value) {
                var ABS_GL = GL_NC;
                var ABS_GT = GT_NC;
                var ABS_GR = GR_NC;
                var ABS_GB = GB_NC;
                var ABS_GCH = GCH_NC;
                var ABS_GCV = GCV_NC;
                var ABS_VL = VL_NC;
                var ABS_VT = VT_NC;
                var ABS_VR = VR_NC;
                var ABS_VB = VB_NC;
                var ABS_VCH = VCH_NC;
                var ABS_VCV = VCV_NC;
                var ABS_GH = GH_NC;
                var ABS_GV = GV_NC;
                var ABS_VH = VH_NC;
                var ABS_VV = VV_NC;
            } else {
                var ABS_GL = GL;
                var ABS_GT = GT;
                var ABS_GR = GR;
                var ABS_GB = GB;
                var ABS_GCH = GCH;
                var ABS_GCV = GCV;
                var ABS_VL = VL;
                var ABS_VT = VT;
                var ABS_VR = VR;
                var ABS_VB = VB;
                var ABS_VCH = VCH;
                var ABS_VCV = VCV;
                var ABS_GH = GH;
                var ABS_GV = GV;
                var ABS_VH = VH;
                var ABS_VV = VV;
            }
            if (
                TL.value != TL_VALUE ||
                T.value != T_VALUE ||
                TR.value != TR_VALUE ||
                L.value != L_VALUE ||
                C.value != CC_VALUE ||
                R.value != R_VALUE ||
                BL.value != BL_VALUE ||
                B.value != B_VALUE ||
                BR.value != BR_VALUE
            ) {
                DIR_ON_CHANGE();
            }
            if (!REL_C.value) {
                if (GEO_BOUNDS.value) {
                    ABS_L = ABS_GL;
                    ABS_B = ABS_GB;
                    ABS_R = ABS_GR;
                    ABS_T = ABS_GT;
                    ABS_CH = ABS_GCH;
                    ABS_CV = ABS_GCV;
                } else {
                    ABS_L = ABS_VL;
                    ABS_B = ABS_VB;
                    ABS_R = ABS_VR;
                    ABS_T = ABS_VT;
                    ABS_CH = ABS_VCH;
                    ABS_CV = ABS_VCV;
                }
                if (TL.value || L.value || BL.value) {
                    H = ABS_L;
                }
                if (T.value || C.value || B.value) {
                    H = ABS_CH;
                }
                if (TR.value || R.value || BR.value) {
                    H = ABS_R;
                }
                if (TL.value || T.value || TR.value) {
                    V = ABS_T;
                }
                if (L.value || C.value || R.value) {
                    V = ABS_CV;
                }
                if (BL.value || B.value || BR.value) {
                    V = ABS_B;
                }
            }
            if (REL_C.value) {
                if (GEO_BOUNDS.value) {
                    H = ABS_GH;
                    V = ABS_GV;
                }
                if (VIZ_BOUNDS.value) {
                    H = ABS_VH;
                    V = ABS_VV;
                }
                if (TL.value || L.value || BL.value) {
                    H = -1 * H;
                }
                if (BL.value || B.value || BR.value) {
                    V = -1 * V;
                }
                if (R.value || C.value || L.value) {
                    V = 0;
                }
                if (T.value || C.value || B.value) {
                    H = 0;
                }
            }
            H_STEP.text = H_STEP_TEXT;
            V_STEP.text = V_STEP_TEXT;
            var H_SHOW = TEXT_TO_DIGIT(H.toString()).toFixed(AFTER_DOT);
            var V_SHOW = TEXT_TO_DIGIT(V.toString()).toFixed(AFTER_DOT);
            H_NUM.text = "H (X): " + H_SHOW + " " + ACTIVE_UNITS;
            V_NUM.text = "V (Y): " + V_SHOW + " " + ACTIVE_UNITS;
            return;
        }
        var DIALOG_BUTTON = dialog_main.show();
        dialog_main_bounds = dialog_main.location;
        if (DIALOG_BUTTON == 1) {
            MOVE();
        }
        if (exit_if_error) {
            return;
        }
        if (exit_if_bad_input) {
            return;
        }
        savePreferences()
    }

    function DIMENSIONS() {
        var objects = OBJ_TO_MOVE;
        var N_objects = objects.length;
        var objects_bounds = new Array();
        var no_clip_bounds = new Array();
        objects_bounds = OBJ_BOUNDS(objects[0]);
        if (exit_if_error) {
            return;
        }
        var OBJ_GL = objects_bounds[0];
        var OBJ_GT = objects_bounds[1];
        var OBJ_GR = objects_bounds[2];
        var OBJ_GB = objects_bounds[3];
        var OBJ_VL = objects_bounds[4];
        var OBJ_VT = objects_bounds[5];
        var OBJ_VR = objects_bounds[6];
        var OBJ_VB = objects_bounds[7];
        no_clip_bounds = NO_CLIP_BOUNDS(objects[0]);
        var OBJ_NC_GL = no_clip_bounds[0];
        var OBJ_NC_GT = no_clip_bounds[1];
        var OBJ_NC_GR = no_clip_bounds[2];
        var OBJ_NC_GB = no_clip_bounds[3];
        var OBJ_NC_VL = no_clip_bounds[4];
        var OBJ_NC_VT = no_clip_bounds[5];
        var OBJ_NC_VR = no_clip_bounds[6];
        var OBJ_NC_VB = no_clip_bounds[7];
        for (var i = 0; i < N_objects; i += 1) {
            var the_obj = objects[i];
            objects_bounds = OBJ_BOUNDS(the_obj);
            var GL_i = objects_bounds[0];
            var GT_i = objects_bounds[1];
            var GR_i = objects_bounds[2];
            var GB_i = objects_bounds[3];
            var VL_i = objects_bounds[4];
            var VT_i = objects_bounds[5];
            var VR_i = objects_bounds[6];
            var VB_i = objects_bounds[7];
            if (GL_i < OBJ_GL) {
                OBJ_GL = GL_i;
            }
            if (GT_i > OBJ_GT) {
                OBJ_GT = GT_i;
            }
            if (GR_i > OBJ_GR) {
                OBJ_GR = GR_i;
            }
            if (GB_i < OBJ_GB) {
                OBJ_GB = GB_i;
            }
            if (VL_i < OBJ_VL) {
                OBJ_VL = VL_i;
            }
            if (VT_i > OBJ_VT) {
                OBJ_VT = VT_i;
            }
            if (VR_i > OBJ_VR) {
                OBJ_VR = VR_i;
            }
            if (VB_i < OBJ_VB) {
                OBJ_VB = VB_i;
            }
            no_clip_bounds = NO_CLIP_BOUNDS(the_obj);
            var GL_NC_i = no_clip_bounds[0];
            var GT_NC_i = no_clip_bounds[1];
            var GR_NC_i = no_clip_bounds[2];
            var GB_NC_i = no_clip_bounds[3];
            var VL_NC_i = no_clip_bounds[4];
            var VT_NC_i = no_clip_bounds[5];
            var VR_NC_i = no_clip_bounds[6];
            var VB_NC_i = no_clip_bounds[7];
            if (GL_NC_i < OBJ_NC_GL) {
                OBJ_NC_GL = GL_NC_i;
            }
            if (GT_NC_i > OBJ_NC_GT) {
                OBJ_NC_GT = GT_NC_i;
            }
            if (GR_NC_i > OBJ_NC_GR) {
                OBJ_NC_GR = GR_NC_i;
            }
            if (GB_NC_i < OBJ_NC_GB) {
                OBJ_NC_GB = GB_NC_i;
            }
            if (VL_NC_i < OBJ_NC_VL) {
                OBJ_NC_VL = VL_NC_i;
            }
            if (VT_NC_i > OBJ_NC_VT) {
                OBJ_NC_VT = VT_NC_i;
            }
            if (VR_NC_i > OBJ_NC_VR) {
                OBJ_NC_VR = VR_NC_i;
            }
            if (VB_NC_i < OBJ_NC_VB) {
                OBJ_NC_VB = VB_NC_i;
            }
        }
        GL = OBJ_GL;
        GT = OBJ_GT;
        GR = OBJ_GR;
        GB = OBJ_GB;
        VL = OBJ_VL;
        VT = OBJ_VT;
        VR = OBJ_VR;
        VB = OBJ_VB;
        GL_NC = OBJ_NC_GL;
        GT_NC = OBJ_NC_GT;
        GR_NC = OBJ_NC_GR;
        GB_NC = OBJ_NC_GB;
        VL_NC = OBJ_NC_VL;
        VT_NC = OBJ_NC_VT;
        VR_NC = OBJ_NC_VR;
        VB_NC = OBJ_NC_VB;
        CLIP = false;
        if (
            GL != GL_NC ||
            GT != GT_NC ||
            GR != GR_NC ||
            GT != GT_NC ||
            VL != VL_NC ||
            VT != VT_NC ||
            VR != VR_NC ||
            VB != VB_NC
        ) {
            CLIP = true;
        }
        GH = GR - GL;
        GV = GT - GB;
        GCH = GL + (GR - GL) / 2;
        GCV = GB + (GT - GB) / 2;
        VH = VR - VL;
        VV = VT - VB;
        VCH = VL + (VR - VL) / 2;
        VCV = VB + (VT - VB) / 2;
        GH_NC = GR_NC - GL_NC;
        GV_NC = GT_NC - GB_NC;
        GCH_NC = GL_NC + (GR_NC - GL_NC) / 2;
        GCV_NC = GB_NC + (GT_NC - GB_NC) / 2;
        VH_NC = VR_NC - VL_NC;
        VV_NC = VT_NC - VB_NC;
        VCH_NC = VL_NC + (VR_NC - VL_NC) / 2;
        VCV_NC = VB_NC + (VT_NC - VB_NC) / 2;
        OBJ_NO_CLIP_TO_SHOW = NO_CLIP_OBJECTS_AND_MASKS;
        NO_CLIP_OBJECTS_AND_MASKS = NO_CLIP_OBJECTS_AND_MASKS.slice(0, 0);
        return;
    }

    function DESELECT_ALL() {
        app.activeDocument.selection = null;
        app.redraw();
        return;
    }

    function MAKE_SELECTION(objects) {
        DESELECT_ALL();
        app.activeDocument.selection = objects;
        app.redraw();
        return;
    }

    function TEXT_TO_DIGIT(txt) {
        var d = txt.toLowerCase();
        var k = 1;
        if (ACTIVE_UNITS == "pt") {
            k = 1;
        }
        if (ACTIVE_UNITS == "in") {
            k = 0.0138888888888889;
        }
        if (ACTIVE_UNITS == "mm") {
            k = 0.352777777777778;
        }
        if (ACTIVE_UNITS == "cm") {
            k = 0.0352777777777778;
        }
        if (ACTIVE_UNITS == "px") {
            k = 1;
        }
        d = parseFloat(txt) * k;
        if (isNaN(d)) {
            d = 0;
            exit_if_bad_input = true;
            return;
        }
        return d;
    }

    function TEXT_TO_POINTS(txt) {
        var d = txt.toLowerCase();
        var k = 1;
        if (ACTIVE_UNITS == "pt") {
            k = 1;
        }
        if (ACTIVE_UNITS == "in") {
            k = 72;
        }
        if (ACTIVE_UNITS == "mm") {
            k = 2.83464566929134;
        }
        if (ACTIVE_UNITS == "cm") {
            k = 28.3464566929134;
        }
        if (ACTIVE_UNITS == "px") {
            k = 1;
        }
        d = parseFloat(txt) * k;
        if (isNaN(d)) {
            d = 0;
            exit_if_bad_input = true;
            return;
        }
        return d;
    }

    function NO_CLIP_BOUNDS(the_obj) {
        GET_NO_CLIP_OBJECTS_AND_MASKS(the_obj);
        var v_left = new Array();
        var g_left = new Array();
        var v_top = new Array();
        var g_top = new Array();
        var v_right = new Array();
        var g_right = new Array();
        var v_bottom = new Array();
        var g_bottom = new Array();
        for (var i = 0; i < NO_CLIP_OBJECTS_AND_MASKS.length; i += 1) {
            g_left[i] = NO_CLIP_OBJECTS_AND_MASKS[i].geometricBounds[0];
            v_left[i] = NO_CLIP_OBJECTS_AND_MASKS[i].visibleBounds[0];
            g_top[i] = NO_CLIP_OBJECTS_AND_MASKS[i].geometricBounds[1];
            v_top[i] = NO_CLIP_OBJECTS_AND_MASKS[i].visibleBounds[1];
            g_right[i] = NO_CLIP_OBJECTS_AND_MASKS[i].geometricBounds[2];
            v_right[i] = NO_CLIP_OBJECTS_AND_MASKS[i].visibleBounds[2];
            g_bottom[i] = NO_CLIP_OBJECTS_AND_MASKS[i].geometricBounds[3];
            v_bottom[i] = NO_CLIP_OBJECTS_AND_MASKS[i].visibleBounds[3];
        }
        var v_L = MIN_IN_ARRAY(v_left);
        var g_L = MIN_IN_ARRAY(g_left);
        var v_T = MAX_IN_ARRAY(v_top);
        var g_T = MAX_IN_ARRAY(g_top);
        var v_R = MAX_IN_ARRAY(v_right);
        var g_R = MAX_IN_ARRAY(g_right);
        var v_B = MIN_IN_ARRAY(v_bottom);
        var g_B = MIN_IN_ARRAY(g_bottom);
        return [g_L, g_T, g_R, g_B, v_L, v_T, v_R, v_B];

        function GET_NO_CLIP_OBJECTS_AND_MASKS(the_obj) {
            if (IS_CLIP(the_obj)) {
                NO_CLIP_OBJECTS_AND_MASKS.push(the_obj.pathItems[0]);
                return;
            }
            if (the_obj.constructor.name == "GroupItem") {
                try {
                    var N_sub_obj = the_obj.pageItems.length;
                    for (var i = 0; i < N_sub_obj; i += 1) {
                        GET_NO_CLIP_OBJECTS_AND_MASKS(the_obj.pageItems[i]);
                    }
                } catch (error) { }
                return;
            }
            NO_CLIP_OBJECTS_AND_MASKS.push(the_obj);
            return;
        }
    }

    function MAX_IN_ARRAY(the_array) {
        var MAX = the_array[0];
        for (var i = 0; i < the_array.length; i += 1) {
            if (the_array[i] > MAX) {
                MAX = the_array[i];
            }
        }
        return MAX;
    }

    function MIN_IN_ARRAY(the_array) {
        var MIN = the_array[0];
        for (var i = 0; i < the_array.length; i += 1) {
            if (the_array[i] < MIN) {
                MIN = the_array[i];
            }
        }
        return MIN;
    }

    function OBJ_BOUNDS(the_obj) {
        try {
            var g_L = the_obj.geometricBounds[0];
            var v_L = the_obj.visibleBounds[0];
            var g_T = the_obj.geometricBounds[1];
            var v_T = the_obj.visibleBounds[1];
            var g_R = the_obj.geometricBounds[2];
            var v_R = the_obj.visibleBounds[2];
            var g_B = the_obj.geometricBounds[3];
            var v_B = the_obj.visibleBounds[3];
        } catch (error) {
            exit_if_error = true;
            return;
        }
        return [g_L, g_T, g_R, g_B, v_L, v_T, v_R, v_B];
    }

    function IS_CLIP(the_obj) {
        try {
            if (the_obj.constructor.name == "GroupItem") {
                if (the_obj.clipped) {
                    return true;
                }
            }
        } catch (error) { }
        return false;
    }

    function GET_NUMBER(the_text) {
        var t = "";
        for (var i = 0; i < the_text.length; i += 1) {
            t_i = the_text[i];
            if (t_i == ",") {
                t_i = ".";
            }
            t = t + t_i;
        }
        t = parseFloat(t);
        if (isNaN(parseFloat(t))) {
            exit_if_bad_input = true;
            return;
        }
        return t;
    }

    function IS_GUIDE(the_obj) {
        try {
            if (the_obj.guides) {
                exit_if_guide = true;
                return true;
            }
        } catch (error) { }
        return false;
    }

    function SELECTED_IN_CLIP(the_obj) {
        try {
            var the_parent = the_obj.parent;
            if (IS_CLIP(the_parent) && the_obj != the_parent.pathItems[0]) {
                return true;
            }
        } catch (error) { }
        return false;
    }

    function MASK_ONLY_SELECTED(the_obj) {
        try {
            var the_parent = the_obj.parent;
            if (IS_CLIP(the_parent) && the_obj == the_parent.pathItems[0]) {
                for (var i = 0; i < the_parent.pageItems.length; i += 1) {
                    if (the_parent.pageItems[i].selected) {
                        return false;
                    }
                }
                return true;
            }
        } catch (error) { }
        return false;
    }

    function SELECTED_IN_GROUP(the_obj) {
        try {
            var the_parent = the_obj.parent;
            if (the_parent.constructor.name == "GroupItem") {
                return true;
            }
        } catch (error) { }
        return false;
    }
}

//encoding table: L R G; R = _mirror ( L ); G = _reverse ( _mirror ( L ) )

function makeEan13(o) {
    var code = o.str,
        led = o.chLed,
        fntName = o.fontName,
        ch_center = o.chCenter,
        ch_select = o.chSelect,
        //chNewLay = o.chNewLay,
        //layNameVal = o.layNameVal,
        reduceVal = o.reduceVal,
        chAddBg = o.chAddBg;

    if (code.length < 13) return;
    if (activeDocument.activeLayer.visible == false) return;
    if (activeDocument.activeLayer.locked == true) return;
    if (documents.length == 0) return;

    activeDocument.rulerOrigin = [0, activeDocument.height]; // Set Zero point ruler on Document

    var encodeString,
        symbol,
        symbolName,
        col = new CMYKColor(),
        MM_TO_PT = 2.834645669,
        PT_TO_MM = 0.352777778,
        structure = [
            "LLLLLL",
            "LLGLGG",
            "LLGGLG",
            "LLGGGL",
            "LGLLGG",
            "LGGLLG",
            "LGGGLL",
            "LGLGLG",
            "LGLGGL",
            "LGGLGL",
        ],
        encodeDigits = [
            "0001101",
            "0011001",
            "0010011",
            "0111101",
            "0100011",
            "0110001",
            "0101111",
            "0111011",
            "0110111",
            "0001011",
        ],
        BAR_H = 22.85,
        BAR_SEP_H = 24.5;

    reduceVal = parseFloat(reduceVal) * MM_TO_PT;

    col.black = 100;

    encodeString = _makeEncodeStr(code);
    symbol = _makeBars(encodeString);
    _makeDigits(code, symbol);

    if (chAddBg == true) {
        var rect = _makeRect(
            symbol.top,
            -3.63 * MM_TO_PT,
            37.29 * MM_TO_PT,
            25.93 * MM_TO_PT /*symbol.height*/,
            symbol,
            0,
            new CMYKColor()
        );
        rect.move(symbol, ElementPlacement.PLACEATEND);
        // rect.resize(100, 101, true, true, true, true, undefined, Transformation.CENTER);
        rect.stroked = false;
    }

    symbolName = "__code#" + code + "@" + makeRandStr(6) + "__";
    symbol.name = symbolName;
    // return encodeString;
    return symbolName;

    /**
     * LIB
     * */

    function _makeDigits(code, digGroup) {
        var digGr = digGroup.groupItems.add();
        var startTop =
            -(BAR_H + 0.25) *
            MM_TO_PT /*-(BAR_H + (BAR_SEP_H - BAR_H) / 3) * MM_TO_PT*/,
            realTop = startTop;
        var left_fr0 = -3 * MM_TO_PT;
        var startFntSize = 13,
            realFntSize = startFntSize,
            fntH = 7.8,
            middTxtW = 38.211,
            left_fr1 = 3.74,
            left_fr2 = 46.772,
            left_fr3 = 89.924;

        // this function lounch (o.tune == true) is changing realTop and realFntSize values
        var digFr_1 = __addDig({
            cont: code.slice(1, 7),
            leftPnt: left_fr1,
            justify: "center",
            tune: true,
        });
        var digFr_2 = __addDig({
            cont: code.slice(7),
            leftPnt: left_fr2,
            justify: "center",
            tune: false,
        });
        var digFr_0 = __addDig({
            cont: code.slice(0, 1),
            leftPnt: left_fr0,
            justify: "left",
            tune: false,
        });
        if (led == true) {
            var digFr_3 = __addDig({
                cont: ">",
                leftPnt: left_fr3,
                justify: "right",
                tune: false,
            });
        }

        function __addDig(o /*o.cont, o.leftPnt, o.justify, o.tune*/) {
            var pntTxt = digGr.textFrames.add();

            pntTxt.textRange.size = realFntSize;
            pntTxt.contents = o.cont;
            pntTxt.textRange.characterAttributes.fillColor = col;
            pntTxt.textRange.characterAttributes.tracking = -50;

            try {
                pntTxt.textRange.characterAttributes.textFont =
                    textFonts.getByName(fntName);
            } catch (e) {
                pntTxt.textRange.characterAttributes.textFont = textFonts[0];
            }

            switch (o.justify) {
                case "left_fr0":
                    // !!! Justification.LEFT is not working
                    pntTxt.textRange.paragraphAttributes.justification =
                        Justification.FULLJUSTIFYLASTLINELEFT;
                    break;
                case "right":
                    pntTxt.textRange.paragraphAttributes.justification =
                        Justification.RIGHT;
                    break;
                case "center":
                    pntTxt.textRange.paragraphAttributes.justification =
                        Justification.CENTER;
                    break;
                default:
                    break;
            }

            if (o.justify == "center") {
                pntTxt.left = o.leftPnt + (middTxtW - pntTxt.width) / 2;
            } else {
                pntTxt.left = o.leftPnt;
            }

            if (o.tune == true) {
                while (_calcCharSize(pntTxt).h > fntH) {
                    realFntSize -= 0.1;
                    pntTxt.textRange.size = realFntSize;
                }
                realTop = startTop + _calcCharSize(pntTxt).top;
            }

            pntTxt.top = realTop;

            return pntTxt;
        }
    }

    function _makeBars(str) {
        var newLay, codeGroup, barsGroup;

        // if (chNewLay == true) {
        //     newLay = activeDocument.layers.add();
        //     newLay.name = layNameVal;
        //     codeGroup = newLay.groupItems.add();
        //     barsGroup = codeGroup.groupItems.add();
        // } else {
        codeGroup = activeDocument.activeLayer.groupItems.add();
        barsGroup = codeGroup.groupItems.add();
        // }

        var x = 0.33 * MM_TO_PT,
            top = 0,
            left = 0,
            width = 0,
            height = BAR_H * MM_TO_PT;
        for (var i = 0; i < str.length; i++) {
            if (str[i] == "0") {
                if (width) {
                    str[i - 1] == "7"
                        ? (height = BAR_SEP_H * MM_TO_PT)
                        : (height = BAR_H * MM_TO_PT);
                    _makeRect(top, left, width, height, barsGroup, reduceVal, col);
                    left += width + x;
                    width = 0;
                    continue;
                }
                left += x;
                continue;
            }
            if (str[i] == "1" || str[i] == "7") {
                width += x;
            }
        }
        if (width) {
            height = BAR_SEP_H * MM_TO_PT;
            _makeRect(top, left, width, height, barsGroup, reduceVal, col);
        }
        return codeGroup;
    }

    function _makeEncodeStr(code) {
        var resultStr = "707";
        var structStr = structure[+code[0]];
        var codeStart = code.slice(1, 7);
        for (var i = 0; i < codeStart.length; i++) {
            switch (structStr[i]) {
                case "L":
                    resultStr += encodeDigits[codeStart[i]];
                    break;
                case "G":
                    resultStr += _reverse(_mirror(encodeDigits[codeStart[i]]));
                    break;
                default:
                    break;
            }
        }
        resultStr += "07070";
        var codeEnd = code.slice(7);
        for (var j = 0; j < codeEnd.length; j++) {
            resultStr += _mirror(encodeDigits[codeEnd[j]]);
        }
        resultStr += "707";
        return resultStr;
    }

    function _makeRect(top, left, width, height, container, reduce, col) {
        container = container || activeDocument.activeLayer;
        var rect = container.pathItems.rectangle(top, left, width + reduce, height);
        rect.stroked = false;
        rect.fillColor = col;
        rect.fillOverprint = false;
        return rect;
    }

    function _reverse(str) {
        return str.split("").reverse().join("");
    }

    function _mirror(str) {
        var mirStr = "";
        for (var i = 0; i < str.length; i++) {
            str[i] == "1" ? (mirStr += "0") : (mirStr += "1");
        }
        return mirStr;
    }

    /**
     * calculate top, bottom spasing and the real height of the capital characters
     *
     * @param {TextFrameItem} frame - object of the TextFrameItem class
     * @return {Object} fntMeas - result object {h, top, bot, w}
     */
    function _calcCharSize(frame) {
        var txt = activeDocument.activeLayer.textFrames.add(),
            fullH,
            fntMeas = {};

        txt.contents = frame.contents;
        // txt.contents                               = 'C';
        txt.textRange.characterAttributes.textFont =
            frame.textRange.characterAttributes.textFont;
        txt.textRange.characterAttributes.size =
            frame.textRange.characterAttributes.size;

        var txtCurv = txt.duplicate().createOutline();

        fullH = txt.height;
        fntMeas.h = txtCurv.height;
        fntMeas.top = Math.abs(txt.position[1] - txtCurv.position[1]);
        fntMeas.bot = fullH - fntMeas.h - fntMeas.top;
        fntMeas.w = txtCurv.w;

        txt.remove();
        txtCurv.remove();

        return fntMeas;
    }
}

function postProcess(o) {
    var ch_center = o.chCenter,
        ch_select = o.chSelect,
        symbolName = o.symbolName,
        symbol = activeDocument.groupItems.getByName(symbolName);

    if (ch_center == true) {
        executeMenuCommand("deselectall");
        symbol.selected = true;
        cut();
        paste();
        if (ch_select == false) {
            executeMenuCommand("deselectall");
        }
    }

    if (ch_select == true && ch_center == false) {
        executeMenuCommand("deselectall");
        symbol.selected = true;
    }
}

function getFonts(chr) {
    var font = {};
    for (var i = 0; i < textFonts.length; i++) {
        font[i] = {
            family: textFonts[i].family,
            style: textFonts[i].style,
            name: textFonts[i].name,
        };
    }
    return JSON.stringify(font);
}

function writeIni(jsonStr) {
    var iniFile = _addIni();
    var f = _writeIni(JSON.stringify(jsonStr));

    return f.fullName;

    function _addIni() {
        var iniName = "ean13_v2-6-0",
            localStoreFolderPath = Folder.userData + "/LocalStore/",
            iniFolder,
            iniFile;

        iniFolder = new Folder(localStoreFolderPath + iniName);
        iniFolder.exists == false ? iniFolder.create() : "";
        iniFile = new File(iniFolder + "/" + iniName + ".ini");

        return iniFile;
    }

    function _writeIni(str) {
        if (iniFile.exists) {
            var iniFullName = iniFile.fullName;
            iniFile.remove();
            iniFile = new File(iniFullName);
        }

        iniFile.open("e");
        iniFile.writeln(str);
        iniFile.close();

        return iniFile;
    }
}

function readIni() {
    var str = "Ups...";
    var iniFile = _addIni();

    iniFile.open("r");
    str = iniFile.read();
    iniFile.close();

    return str /*JSON.stringify(str)*/;

    function _addIni() {
        var iniName = "ean13_v2-6-0",
            localStoreFolderPath = Folder.userData + "/LocalStore/",
            iniFolder,
            iniFile;

        iniFolder = new Folder(localStoreFolderPath + iniName);
        iniFolder.exists == false ? iniFolder.create() : "";
        iniFile = new File(iniFolder + "/" + iniName + ".ini");

        return iniFile;
    }
}

function delIni() {
    var iniName = "ean13_v2-6-0",
        localStoreFolderPath = Folder.userData + "/LocalStore/",
        iniFolder = new Folder(localStoreFolderPath + iniName),
        iniFile;

    if (!iniFolder.exists) {
        return;
    }
    iniFile = new File(iniFolder + "/" + iniName + ".ini");
    if (!iniFile.exists) {
        return;
    }
    iniFile.remove();
    iniFolder.remove();

    return true;
}

function makeRandStr(len) {
    return ("1" + new Date() * Math.random() * 10000).slice(0, len);
}

function removeExtension(filename) {
    var lastDotIndex = filename.lastIndexOf('.');
    // 检查是否存在点号，且不在开头或末尾
    if (lastDotIndex === -1 || lastDotIndex === 0 || lastDotIndex === filename.length - 1) {
        return filename;
    }
    return filename.substring(0, lastDotIndex);
}
