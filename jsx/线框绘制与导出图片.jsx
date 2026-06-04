#targetengine main
if (app.documents.length > 0) {
    var res = "palette {text: '线框绘制与导出图片', alignChildren: 'fill', \
        drawline: Panel {orientation: 'column', alignChildren:'fill', \
            text: '绘制框线', \
            name1: Group {orientation: 'column', alignChildren:'left', \
                st: StaticText {text:'宽度尺寸:'}, \
                HPoints: EditText {characters: 25, helpTip: '输入尺寸序列，可以使用半角逗号，全角逗号以及空格进行分隔。'} \
            } \
            name2: Group {orientation: 'column', alignChildren:'left', \
                st: StaticText {text:'高度尺寸:'}, \
                VPoints: EditText {characters: 25, helpTip: '输入尺寸序列，可以使用半角逗号，全角逗号以及空格进行分隔。'} \
            } \
            name3: Group {orientation: 'row', alignment:'fill', \
                ShowUnits: Checkbox {text:'显示单位', value: 1, alignment:['left','center']}, \
                st: StaticText {text:'标注字高:', alignment:['right','center']}, \
                DimFontSize: EditText {characters: 5, helpTip: '标注字体高度', alignment:['right','center']} \
            } \
            name4: Group {orientation: 'row', alignment:'fill', \
                title: Button {text: '插入标题', properties:{ name:'title' }, alignment:['left','center']} \
                draw: Button {text: '绘制框线', properties:{ name:'draw' }, alignment:['right','center']} \
            } \
        } \
        exports: Panel {orientation: 'column', alignChildren:'left', \
            text: '导出文件', \
            name1: Group {orientation: 'column', alignChildren:'left', \
                name: Group {orientation: 'row', alignment:'fill', \
                    st: StaticText {text:'输出路径:', alignment:['left','center']}, \
                    selectpath: Button {text: '浏览...', properties:{ name: 'selectpath' }, alignment:['right','center']} \
                } \
                filepath: EditText {characters: 25, helpTip: '指定输出路径'} \
            } \
            name2: Group {orientation: 'column', alignChildren:'left', \
                name: Group {orientation: 'row', alignment:'fill', \
                    st: StaticText {text:'输出文件名:', alignment:['left','center']}, \
                    filenamebt: Button {text: '当前文件名', properties:{ name: 'getfilename' }, alignment:['right','center']} \
                } \
                filename: EditText {characters: 25} \
            } \
            name3: Group {orientation: 'row', alignment:['fill','center'], \
                ShowDate: Checkbox {text: '添加日期', value: 0, alignment:['left','center']}, \
                st: StaticText {text:'DPI:', alignment:['right','center']}, \
                exportdpi: EditText {characters: 4} \
            } \
            buttons: Group {orientation:'row', alignment:'fill', \
                exportfile: Button {text:'导出文件', alignment:['left','center'], \
                                    helpTip:'根据选择路径和文件名称，导出当前文件为 JPG 文件。'}, \
                exportSelection: Button {text:'导出选定', alignment:['right','center'], \
                                         helpTip:'根据选择路径和文件名称，导出选择对象为 JPG 文件。'} \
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
    win.exports.name1.filepath.text = getPreference('filepath', Folder.desktop);
    win.exports.name2.filename.text = removeExtension(app.activeDocument.name);
    win.exports.name3.ShowDate.value = getPreference('ShowDate', false);
    win.exports.name3.exportdpi.text = getPreference('exportdpi', '300');
    
    // “插入标题”按钮点击事件处理函数
    win.drawline.name4.title.onClick = function () {
        var titlepath = new Folder($.fileName).path + "/标题栏.svg";
        var code = 'if (app.documents.length > 0) {\n' +
            '    var doc = app.activeDocument;\n' +
            '    var titleDoc = new File("' + titlepath + '");\n' +
            '    if (titleDoc.exists) {\n' +
            '        doc.groupItems.createFromFile(titleDoc);\n' +
            '    };\n' +
            '}';
        // 发送代码到 Illustrator
        buildMsg(code);
    }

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
                '    t.textRange.characterAttributes.textFont = app.textFonts.getByName("MicrosoftYaHei");\n' +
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

    // “浏览...”按钮点击事件处理函数
    win.exports.name1.name.selectpath.onClick = function () {
        var folder = Folder.selectDialog("选择输出路径");
        if (folder != null) {
            win.exports.name1.filepath.text = folder.fsName; // 将选择的路径显示在编辑框中
            savePreferences();
        }
    };
    // “当前文件名”按钮点击事件处理函数
    win.exports.name2.name.filenamebt.onClick = function () {
        var code = 'if (app.documents.length > 0) {\n' +
            '    win.exports.name2.filename.text = removeExtension(app.activeDocument.name);\n' +
            '}';
        // 发送代码到 Illustrator
        buildMsg(code);
    };
    // “导出所选区域”按钮点击事件处理函数
    win.exports.buttons.exportSelection.onClick = function () {
        savePreferences();
        if (win.exports.name1.filepath.text == "" || win.exports.name2.filename.text == "") {
            alert("请检查输出路径和输出文件名", "提示");
            return;
        }
        exportSelectionAsJPG(win.exports.name1.filepath.text, win.exports.name2.filename.text, 0, win.exports.name3.ShowDate.value);
    };

    // “导出文件”按钮点击事件处理函数
    win.exports.buttons.exportfile.onClick = function () {
        savePreferences();
        var dpivalue = Number(win.exports.name3.exportdpi.text) / 72 * 100;
        if (win.exports.name1.filepath.text == "" || win.exports.name2.filename.text == "") {
            alert("请检查输出路径和输出文件名", "提示");
            return;
        }
        var code = 'if (app.documents.length > 0) {\n' +
        '    var doc = app.activeDocument;\n' +
        '    var texts = doc.textFrames;\n' +
        '    var date = new Date();\n' +
        '    var year = date.getFullYear();\n' +
        '    var month = String(date.getMonth() + 1);\n' +
        '    var day = String(date.getDate());\n' +
        '    var hour = String(date.getHours());\n' +
        '    var minute = String(date.getMinutes());\n' +
        '    if (month < 10) month = "0" + month;\n' +
        '    if (day < 10) day = "0" + day;\n' +
        '    if (hour < 10) hour = "0" + hour;\n' +
        '    if (minute < 10) minute = "0" + minute;\n' +
        '    var formattedDate = "出稿日期  " + year + "/" + month + "/" + day + " " + hour + ":" + minute;\n' +
        '    if (' + win.exports.name3.ShowDate.value + ') {\n' +
        '        var layerbool = doc.layers[0].locked;\n' +
        '        if (layerbool) {\n' +
        '            doc.layers[0].locked=false;\n' +
        '        };\n' +
        '        var textFrame = doc.textFrames.add();\n' +
        '        textFrame.contents = "日期:" + formattedDate;\n' +
        '        textFrame.textRange.characterAttributes.size = 15;\n' +
        '        textFrame.textRange.characterAttributes.textFont = app.textFonts.getByName("MicrosoftYaHei");\n' +
        '        var activeArtboard = doc.artboards[0];\n' +
        '        var artboardRect = activeArtboard.artboardRect;\n' +
        '        textFrame.position = [artboardRect[0], artboardRect[1]+80];\n' +
        '    } else {\n' +
        '        for (var i = 0; i < texts.length; i++) {\n' +
        '            if (texts[i].contents.match("出稿日期")) {\n' +
        '                if (texts[i].parent instanceof Layer) {\n' +
        '                    if (texts[i].parent.visible) {\n' +
        '                        texts[i].contents = formattedDate;\n' +
        '                    };\n' +
        '                } else if (texts[i].parent instanceof GroupItem) {;\n' +
        '                    if (texts[i].parent.layer.visible) {\n' +
        '                        texts[i].contents = formattedDate;\n' +
        '                    };\n' +
        '                };\n' +
        '            };\n' +
        '        };\n' +
        '    };\n' +
        '    var exportOptions = new ExportOptionsJPEG();\n' +
        '    exportOptions.qualitySetting = 100;\n' +
        '    exportOptions.antiAliasing = true;\n' +
        '    exportOptions.horizontalScale = ' + dpivalue + ';\n' +
        '    exportOptions.verticalScale = ' + dpivalue + ';\n' +
        '    var file = new File("' + win.exports.name1.filepath.text + '/' + win.exports.name2.filename.text + '.jpg");\n' +
        '    file.overwrite = true;\n' +
        '    doc.exportFile(file, ExportType.JPEG, exportOptions);\n' +
        '    if (' + win.exports.name3.ShowDate.value + ') {\n' +
        '        textFrame.remove();\n' +
        '        if (layerbool) {\n' +
        '            doc.layers[0].locked=true;\n' +
        '        };\n' +
        '    };\n' +
        '    alert("导出整个文件成功", "提示");\n' +
        '}';
    buildMsg(code);
    };

    // 导出选中区域为JPEG
    function exportSelectionAsJPG(filepath, filename, margin, showdate) {
        savePreferences();
        var dpivalue = Number(win.exports.name3.exportdpi.text) / 72 * 100;
        var code =
            'function getCombinedBounds(bounds1, bounds2) {\n' +
            '    var left = Math.min(bounds1[0], bounds2[0]);\n' +
            '    var top = Math.max(bounds1[1], bounds2[1]);\n' +
            '    var right = Math.max(bounds1[2], bounds2[2]);\n' +
            '    var bottom = Math.min(bounds1[3], bounds2[3]);\n' +
            '    return [left, top, right, bottom];\n' +
            '}\n' +
            'function exportActiveArtboardAsJPGWithMargin(filepath, filename, margin, showdate) {\n' +
            '    var doc = app.activeDocument;\n' +
            '    var artboards = doc.artboards;\n' +
            '    var abIndex = artboards.getActiveArtboardIndex();\n' +
            '    var ab = artboards[abIndex];\n' +
            '    var selections = doc.selection;\n' +
            '    if (selections.length === 0) {\n' +
            '        alert("请先选择要导出的对象。", "提示");\n' +
            '        return;\n' +
            '    }\n' +
            '    var originalBounds = ab.artboardRect;\n' +
            '    var bounds = selections[0].geometricBounds;\n' +
            '    for (var i = 1; i < selections.length; i++) {\n' +
            '        bounds = getCombinedBounds(bounds, selections[i].geometricBounds);\n' +
            '    }\n' +
            '    var newBounds = [\n' +
            '        bounds[0] - margin, \n' +
            '        bounds[1] + margin, \n' +
            '        bounds[2] + margin, \n' +
            '        bounds[3] - margin\n' +
            '    ];\n' +
            '    for (var i = 0; i < newBounds.length; i++) {\n' +
            '        newBounds[i] = Number(newBounds[i]);\n' +
            '    }\n' +
            '    try {\n' +
            '        ab.artboardRect = newBounds;\n' +
            '    } catch (e) {\n' +
            '        alert("设置画板边界时出错: " + e.message);\n' +
            '        return;\n' +
            '    }\n' +
            '    if (' + showdate + ') {\n' +
            '        var date = new Date();\n' +
            '        var year = date.getFullYear();\n' +
            '        var month = String(date.getMonth() + 1);\n' +
            '        var day = String(date.getDate());\n' +
            '        var hour = String(date.getHours());\n' +
            '        var minute = String(date.getMinutes());\n' +
            '        if (month < 10) month = "0" + month;\n' +
            '        if (day < 10) day = "0" + day;\n' +
            '        if (hour < 10) hour = "0" + hour;\n' +
            '        if (minute < 10) minute = "0" + minute;\n' +
            '        var formattedDate = year + "/" + month + "/" + day + " " + hour + ":" + minute;\n' +
            '        var layerbool = doc.layers[0].locked;\n' +
            '        if (layerbool) {\n' +
            '            doc.layers[0].locked = false;\n' +
            '        }\n' +
            '        var textFrame = doc.textFrames.add();\n' +
            '        textFrame.contents = "日期:" + formattedDate;\n' +
            '        textFrame.textRange.characterAttributes.size = 15;\n' +
            '        textFrame.textRange.characterAttributes.textFont = app.textFonts.getByName("MicrosoftYaHei");\n' +
            '        textFrame.position = [bounds[0], bounds[1] + 20];\n' +
            '    }\n' +
            '    var exportOptions = new ExportOptionsJPEG();\n' +
            '    exportOptions.qualitySetting = 100;\n' +
            '    exportOptions.antiAliasing = true;\n' +
            '    exportOptions.horizontalScale = ' + dpivalue + ';\n' +
            '    exportOptions.verticalScale = ' + dpivalue + ';\n' +
            '    exportOptions.artBoardClipping = true;\n' +
            '    var file = new File(filepath + "/" + filename + ".jpg");\n' +
            '    file.overwrite = true;\n' +
            '    try {\n' +
            '        doc.exportFile(file, ExportType.JPEG, exportOptions);\n' +
            '        alert("导出选定区域成功", "提示");\n' +
            '    } catch (e) {\n' +
            '        alert("导出画板时出错: " + e.message);\n' +
            '        return;\n' +
            '    }\n' +
            '    if (' + showdate + ') {\n' +
            '        textFrame.remove();\n' +
            '        if (layerbool) {\n' +
            '            doc.layers[0].locked = true;\n' +
            '        }\n' +
            '    }\n' +
            '    try {\n' +
            '        ab.artboardRect = originalBounds;\n' +
            '    } catch (e) {\n' +
            '        alert("恢复画板边界时出错: " + e.message);\n' +
            '    }\n' +
            '}\n' +
            'exportActiveArtboardAsJPGWithMargin("' + filepath + '", "' + filename + '", ' + margin + ', ' + showdate + ');\n';

        // 发送代码到 Illustrator
        buildMsg(code);
    }

    win.center();
    win.show();

    // 保存偏好设置
    function savePreferences() {
        app.preferences['HPoints'] = win.drawline.name1.HPoints.text;
        app.preferences['VPoints'] = win.drawline.name2.VPoints.text;
        app.preferences['ShowUnits'] = win.drawline.name3.ShowUnits.value;
        app.preferences['DimFontSize'] = win.drawline.name3.DimFontSize.text;
        app.preferences['filepath'] = win.exports.name1.filepath.text;
        app.preferences['ShowDate'] = win.exports.name3.ShowDate.value;
        app.preferences['exportdpi'] = win.exports.name3.exportdpi.text;
    }

    function removeExtension(filename) {
        const lastDotIndex = filename.lastIndexOf('.');
        // 检查是否存在点号，且不在开头或末尾
        if (lastDotIndex === -1 || lastDotIndex === 0 || lastDotIndex === filename.length - 1) {
            return filename;
        }
        return filename.substring(0, lastDotIndex);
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