/*jslint vars: true, plusplus: true, devel: true, nomen: true, regexp: true, indent: 4, maxerr: 50 */
/*global $, window, location, CSInterface, SystemPath, themeManager*/

(function () {
  'use strict';

  var csInterface = new CSInterface();
  init();

  function init() {

    themeManager.init();

    loadJSX('json2.js');

    var btnGen = document.getElementById('btn_gen'),
      btnSave = document.getElementById('btn_save'),
      btnDefaults = document.getElementById('btn_defaults'),
      btnRefresh = document.getElementById('btn_refresh')

    var digField = document.getElementById('code_val'),
      checkDigit = document.getElementById('check_digit')
      //chNewLay = document.getElementById('ch_new_lay'),
      //layNameVal = document.getElementById('lay_name_val');

    var settingsTitleElem = document.getElementById('settings_title'),
      settingsContentElem = document.getElementById('settings')


    csInterface.addEventListener("documentAfterActivate", (result) => {
      var filename = $(result.data).find("name")[0].innerText;
      var urlpath = $(result.data).find("url")[0].innerText;
      document.getElementById('export_filename').value = removeExtension(filename);
      document.getElementById('file_path').value = convertFilePath(urlpath);
    });

    csInterface.evalScript('if (app.documents.length > 0 && app.activeDocument.path != "") {app.activeDocument.path.fsName;}', (result) => {
      if (result !== 'undefined') {
        document.getElementById('file_path').value = result;
      }
    });
    
    csInterface.evalScript('Folder.desktop', (result) => {
      document.getElementById('export_path').value = result;
    });

    csInterface.evalScript('if (app.documents.length > 0) {app.activeDocument.name};', (result) => {
      if (result !== 'undefined') {
        document.getElementById('export_filename').value = removeExtension(result);
      }
    });

    function removeExtension(filename) {
      var lastDotIndex = filename.lastIndexOf('.');
      // 检查是否存在点号，且不在开头或末尾
      if (lastDotIndex === -1 || lastDotIndex === 0 || lastDotIndex === filename.length - 1) {
        return filename;
      }
      return filename.substring(0, lastDotIndex);
    }

    function convertFilePath(path) {
      // 处理 URL 编码的字符，例如 '%20' 转换为空格
      path = decodeURIComponent(path);

      // 判断路径是否以 'file:///' 开头
      if (path.startsWith('file:///')) {
        // 移除 'file:///' 前缀
        path = path.slice(8);

        // 判断路径是否包含文件名，并移除文件名及其前的斜杠
        const lastIndex = path.lastIndexOf('/');
        if (lastIndex !== -1) {
          path = path.slice(0, lastIndex);
        }

        // 将路径中的斜杠替换为 Windows 风格的反斜杠
        path = path.replace(/\//g, '\\');

        if (path.endsWith(':')) {
          path = path + '\\';
        }
      } else if (path.startsWith('file://')) {
        // 移除 'file://' 前缀
        path = path.slice(7);

        // 将路径中的斜杠替换为双反斜杠（网络路径）
        path = path.replace(/^\//, '\\\\').replace(/\//g, '\\');

        // 判断路径是否包含文件名，并移除文件名及其前的斜杠
        const lastIndex = path.lastIndexOf('\\');
        if (lastIndex !== -1 && lastIndex !== path.length - 1) { // 确保不是路径末尾的斜杠
          path = path.slice(0, lastIndex);
        }
      }

      return path;
    }

    function LastCode(digField = document.getElementById('code_val')) {
      let _key = 'lastCode';

      function setLastCode() {
        var digitsStore = localStorage.getItem(_key);

        if (!localStorage.getItem(_key)) return;
        digField.value = +digitsStore;

      }

      function storeCurrentCode() {
        if (!digField.value) {
          localStorage.clear();
          return;
        }
        localStorage.setItem(_key, digField.value);
      }

      this.setLastCode = setLastCode;
      this.storeCurrentCode = storeCurrentCode;
    }

    let lastCode = new LastCode(digField);

    (function showWaitMessage() {
      document.body.className = 'hostElt hostBody';
      document.getElementById('content').className = 'content-hide';
      document.getElementById('message_elt').className = 'message';
    }());

    csInterface.evalScript('getFonts()', function (result) {
      var opts = makeDefaultOpts();
      var fontList = JSON.parse(result);

      insertFontList(fontList);
      csInterface.evalScript('readIni()', function (result) {
        opts = JSON.parse(result);
        lastCode.setLastCode();
        setPanOpts(opts);
        {
          var digStr = document.getElementById('code_val').value;
          if (digStr.length == 12) {
            checkDigit.innerHTML = calcCheсkDigit(digStr);
          } else {
            checkDigit.innerHTML = 'X';
          }
        }
      });

      (function hideWaitMessage() {
        document.body.className = 'hostElt';
        document.getElementById('content').className = '';
        document.getElementById('message_elt').className = 'message message-hide';
      }());

      _fitPanelToContent();

    });

    /** * * * * * * * * *
     * * * HANDLERS * * *
     * * * * * * * * * **/

    digField.addEventListener('input', controlEnterDigits);
    digField.addEventListener('input', function (e) {
      lastCode.storeCurrentCode();
    });

    btnGen.onclick = function () {
      var opts;
      var digStr = document.getElementById('code_val').value;

      if (digStr.length == 12) {
        opts = getPanOpts();
        opts.str = digStr + checkDigit.innerHTML;
        csInterface.evalScript('makeEan13(' + JSON.stringify(opts) + ')', function (result) {
          setTimeout(function () {

          }, 1000);
          opts.symbolName = result;

          csInterface.evalScript('postProcess(' + JSON.stringify(opts) + ')');
        });
      }
    };

    digField.onkeyup = function (e) {
      var digStr = document.getElementById('code_val').value;
      if (digStr.length == 12) {
        checkDigit.innerHTML = calcCheсkDigit(digStr);
      } else {
        checkDigit.innerHTML = 'X';
      }
    };

    // chNewLay.onclick = function () {
    //   if (layNameVal.disabled == false) {
    //     layNameVal.disabled = true;
    //     return;
    //   }
    //   layNameVal.disabled = false;
    //   return;
    // };

    settingsTitleElem.onclick = function (e) {
      let titleSpan = document.querySelector('.settings-title-span');

      if (settingsContentElem.className != 'settings-close') {
        settingsContentElem.className = 'settings-close';
        titleSpan.classList.remove('settings-title-span_open');
        titleSpan.classList.add('settings-title-span_close');
        writeIni(getPanOpts());
        _fitPanelToContent();
        return;
      }
      settingsContentElem.className = '';
      titleSpan.classList.remove('settings-title-span_close');
      titleSpan.classList.add('settings-title-span_open');
      writeIni(getPanOpts());
      _fitPanelToContent();
    };

    btnDefaults.onclick = function () {
      csInterface.evalScript('delIni()', function (result) {
        var opts = makeDefaultOpts();
        localStorage.clear();
        document.getElementById('code_val').value = '';
        document.getElementById('check_digit').innerHTML = 'X';
        document.getElementById('sel_font').selectedIndex = 0;
        setPanOpts(opts);
        writeIni(opts);
        _fitPanelToContent();
      });
    };

    btnSave.onclick = function () {
      writeIni(getPanOpts());
    };

    btnRefresh.onclick = function () {
      reloadPanel();
    };

    document.getElementById('btn_ArrayDuplicate').onclick = function () {
      csInterface.evalScript('ArrayDuplicate()');
    };

    document.getElementById('btn_DrawLine').onclick = function () {
      csInterface.evalScript('DrawLine()');
    };

    document.getElementById('btn_InsertTitle').onclick = function () {
      var filepath = csInterface.getSystemPath(SystemPath.EXTENSION) + '/jsx/标题栏.svg';
      csInterface.evalScript('InsertTitle(' + JSON.stringify(filepath) + ')');
    };

    document.getElementById('btn_UpdateTitle').onclick = function () {
      csInterface.evalScript('UpdateTitle()');
    };

    document.getElementById('btn_toFull').onclick = function () {
      csInterface.evalScript('FullAndHalf("FULL")');
    };

    document.getElementById('btn_toHalf').onclick = function () {
      csInterface.evalScript('FullAndHalf("HALF")');
    };

    document.getElementById('btn_unAllGroup').onclick = function () {
      csInterface.evalScript('unAllGroup()');
    }

    document.getElementById('btn_selectTextFrame').onclick = function () {
      csInterface.evalScript('selectTextFrame()');
    }

    document.getElementById('btn_ResizeToSize').onclick = function () {
      csInterface.evalScript('ResizeToSize()');
    };

    // btnColorValue.onclick = function () {
    //   csInterface.evalScript('ColorValue()');
    // };

    // btnMultiEditText.onclick = function () {
    //   csInterface.evalScript('MultiEditText()');
    // };

    document.getElementById('btn_aligntextfieldleft').onclick = function () {
      csInterface.evalScript('alignTextFieldLocation("LEFT")');
    }

    document.getElementById('btn_aligntextfieldcenter').onclick = function () {
      csInterface.evalScript('alignTextFieldLocation("CENTER")');
    }

    document.getElementById('btn_aligntextfieldright').onclick = function () {
      csInterface.evalScript('alignTextFieldLocation("RIGHT")');
    }

    document.getElementById('btn_EAN13minics2').onclick = function () {
      csInterface.evalScript('EAN13minics2()');
    }

    document.getElementById('btn_SelectFontText').onclick = function () {
      csInterface.evalScript('SelectFontText()');
    }

    document.getElementById('btn_Specify').onclick = function () {
      csInterface.evalScript('Specify()');
    }

    document.getElementById('btn_path').onclick = function () {
      csInterface.evalScript('SelectPath()', (result) => {
        if (result !== 'undefined') {
          document.getElementById('export_path').value = result;
        }
      });
    }

    document.getElementById('btn_exportfile').onclick = function () {
      var path = document.getElementById('export_path').value;
      if (document.getElementById("ch_filename_layername").checked) {
        csInterface.evalScript('if (app.documents.length > 0) {app.activeDocument.activeLayer.name};', (layername) => {
          if (layername !== 'undefined') {
            if (document.getElementById("ch_export_modifytime").checked) {
              csInterface.evalScript('exportjpgfile(' + JSON.stringify(path + '/' + layername) + ', false)');
            } else {
              csInterface.evalScript('exportjpgfile(' + JSON.stringify(path + '/' + layername) + ', true)');
            }
          }
        });
      } else {
        var filename = document.getElementById('export_filename').value;
        if (document.getElementById("ch_export_modifytime").checked) {
          csInterface.evalScript('exportjpgfile(' + JSON.stringify(path + '/' + filename) + ', false)');
        } else {
          csInterface.evalScript('exportjpgfile(' + JSON.stringify(path + '/' + filename) + ', true)');
        }
      }
    }

    document.getElementById('btn_exportselection').onclick = function () {
      var path = document.getElementById('export_path').value;
      if (document.getElementById("ch_filename_layername").checked) {
        csInterface.evalScript('if (app.documents.length > 0) {app.activeDocument.activeLayer.name};', (layername) => {
          if (layername !== 'undefined') {
            csInterface.evalScript('exportSelectionAsJPG(' + JSON.stringify(path + '/' + layername) + ')');
          }
        });
      } else {
        var filename = document.getElementById('export_filename').value;
        csInterface.evalScript('exportSelectionAsJPG(' + JSON.stringify(path + '/' + filename) + ')');
      }
    }

    /** * * * * * * * *
     * * * MY LIB * * *
     * * * * * * * * **/
    function controlEnterDigits() {
      var re = /[^\d]/gmi; // only digits
      digField.value = ((digField.value).replace(re, '')).slice(0, 12);
    }

    /**
     * расчёт контрольной цифры кода ean13
     *
     * @param {String} str 12 цифр кода
     * @return {Number} check_digit 13-я контрольная цифра
     * */
    function calcCheсkDigit(str) {
      var x = 0, y = 0, z = 0, checkDigit;
      for (var i = 0; i < str.length; i++) {
        (i % 2 != 0) ? x += +str.slice(i, i + 1) : y += +str.slice(i, i + 1);
      }
      z = 3 * x + y;
      (z % 10 == 0) ? checkDigit = 0 : checkDigit = (10 - (z + 10) % 10);
      return checkDigit;
    }

    function makeDefaultOpts() {
      var opts = {};

      opts.str = '';

      opts.chLed = false;
      opts.chCenter = false;
      opts.chSelect = false;
      opts.chAddBg = false;
      //opts.chNewLay = false;

      opts.reduceVal = 0.00;
      //opts.layNameVal = '';
      //opts.layNameDisabled = true;
      opts.fontName = '';
      opts.settingsDisplayClass = '';
      opts.settingsTitleSpanClass = 'settings-title-span settings-title-span_open';

      return opts;
    }

    function getPanOpts() {
      var opts = {};
      opts.chLed = document.getElementById('ch_led').checked;
      opts.chCenter = document.getElementById('ch_center').checked;
      opts.chSelect = document.getElementById('ch_select').checked;
      //opts.chNewLay = document.getElementById('ch_new_lay').checked;
      opts.chAddBg = document.getElementById('ch_add_bg').checked;
      opts.reduceVal = document.getElementById('reduce_val').value;
      //opts.layNameVal = document.getElementById('lay_name_val').value;
      //opts.layNameDisabled = document.getElementById('lay_name_val').disabled;

      var selFont = document.getElementById('sel_font');
      opts.fontName = selFont[selFont.selectedIndex].text;

      opts.settingsDisplayClass = document.getElementById('settings').className;
      opts.settingsTitleSpanClass = document.querySelector('.settings-title-span').className;

      return opts;
    }

    function setPanOpts(opts) {

      document.getElementById('ch_led').checked = opts.chLed;
      document.getElementById('ch_center').checked = opts.chCenter;
      document.getElementById('ch_select').checked = opts.chSelect;
      //document.getElementById('ch_new_lay').checked = opts.chNewLay;
      document.getElementById('ch_add_bg').checked = opts.chAddBg;
      document.getElementById('reduce_val').value = opts.reduceVal;
      //document.getElementById('lay_name_val').value = opts.layNameVal;
      //document.getElementById('lay_name_val').disabled = opts.layNameDisabled;

      _selectOptByText(opts.fontName, 'sel_font');

      document.getElementById('settings').className = opts.settingsDisplayClass;
      document.querySelector('.settings-title-span').className = opts.settingsTitleSpanClass;

      function _selectOptByText(text, selectId) {
        var obj = document.getElementById(selectId).options;

        for (var key in obj) {

          if ((obj[key]).text == text) {
            (obj[key]).selected = true;
            return;
          }
        }
      }
    }

    function insertFontList(fontList) {
      for (var key in fontList) {
        var optFont = document.createElement('option');
        optFont.innerHTML = fontList[key].name;
        optFont.selected = false;
        document.getElementById('sel_font').appendChild(optFont);
      }
    }

  }

  /** * * * * * * * * * *
   * * * NATIVE LIB * * *
   * * * * * * * * * * **/
  // Reloads extension panel
  function reloadPanel() {
    location.reload();
  }

  function loadJSX(fileName) {
    var extensionRoot = csInterface.getSystemPath(SystemPath.EXTENSION) + '/jsx/';
    csInterface.evalScript('$.evalFile("' + extensionRoot + fileName + '")');
  }

  function writeIni(opts) {
    csInterface.evalScript('writeIni(' + JSON.stringify(opts) + ')');
  }

  function _fitPanelToContent() {
    setTimeout(function () {
      csInterface.resizeContent(document.documentElement.offsetWidth, document.documentElement.offsetHeight);
    }, 500);
  }

}());
