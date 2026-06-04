// 导出当前文档为JPG
function exportjpgfile(filepath, timeflag) {
    if (app.documents.length > 0) {
        if (timeflag) {
            var doc = app.activeDocument;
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
                    if (texts[i].parent instanceof Layer) {
                        if (texts[i].parent.visible) {
                            texts[i].contents = formattedDate;
                            var modify = true;
                        }
                    } else if (texts[i].parent instanceof GroupItem) {
                        if (texts[i].parent.layer.visible) {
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
            // doc.save();
        }
    }
}

var filepath="~/Desktop"

exportjpgfile(filepath, false);