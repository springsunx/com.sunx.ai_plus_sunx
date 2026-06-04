function dimension() {
	if (app.documents.length > 0) {

		// Create empty dialog window
		var specifyDialogBox = new Window('dialog', 'Specify');
		specifyDialogBox.frameLocation = [500, 400];
		specifyDialogBox.size = [350, 150];

		specifyDialogBox.intro = specifyDialogBox.add('statictext', [20, 10, 310, 50]);
		specifyDialogBox.intro.text = '选择要指定的尺寸:';

		//specifyDialogBox.where = specifyDialogBox.add('dropdownlist', [20, 50, 100, 40]);
		//specifyDialogBox.where.selection = specifyDialogBox.where.add('item', '上');
		//specifyDialogBox.where.add('item', '右');
		//specifyDialogBox.where.add('item', '下');
		//specifyDialogBox.where.add('item', '左');

		specifyDialogBox.top = specifyDialogBox.add('checkbox', [140, 54, 300, 90], '上');
		specifyDialogBox.bottom = specifyDialogBox.add('checkbox', [140, 54, 300, 90], '下');
		specifyDialogBox.left = specifyDialogBox.add('checkbox', [140, 54, 300, 90], '左');
		specifyDialogBox.right = specifyDialogBox.add('checkbox', [140, 54, 300, 90], '右');

		specifyDialogBox.units = specifyDialogBox.add('checkbox', [140, 54, 300, 90], '包括单位标签');
		specifyDialogBox.units.value = true;

		specifyDialogBox.btn = specifyDialogBox.add('button', [140, 100, 280, 140], '指定对象 ▸', 'spec');

		// document
		var doc = activeDocument;
		var activeIndex = doc.artboards.getActiveArtboardIndex();

		// count selected items
		var selectedItems = parseInt(doc.selection.length) || 0;

		// spec layer
		try {
			var specsLayer = doc.layers["框线_" + activeIndex];
			specsLayer.locked = false;
		} catch (err) {
			var specsLayer = doc.layers.add();
			specsLayer.name = "框线_" + activeIndex;
		}

		// measurement line and text color in RGB
		var color = new RGBColor;
		color.red = 255;
		color.green = 0;
		color.blue = 31;

		// gap between measurement lines and object
		var gap = 5;

		// size of perpendicular measurement lines.
		var size = 18 * 1.5;

		// number of decimal places in measurement
		var decimals = 1;

		/**
			Start the spec
		*/
		function startSpec() {

			if (selectedItems == 1) {
				specSingle(doc.selection[0].geometricBounds, specifyDialogBox.where.selection.text, size);
			} else if (selectedItems == 2) {
				specDouble(doc.selection[0], doc.selection[1], specifyDialogBox.where.selection.text, size);
			} else {
				alert('请至少选择 1 或 2 个项目.');
			}

			specifyDialogBox.close();
		}


		/**
			Spec the gap between 2 elements
		*/
		function specDouble(item1, item2, where) {

			var bound = new Array(0, 0, 0, 0);

			var a = item1.geometricBounds;
			var b = item2.geometricBounds;

			if (where == '上' || where == '下') {

				if (b[0] > a[0]) { // item 2 on right,

					if (b[0] > a[2]) { // no overlap
						bound[0] = a[2];
						bound[2] = b[0];
					} else { // overlap
						bound[0] = b[0];
						bound[2] = a[2];
					}
				} else if (a[0] >= b[0]) { // item 1 on right

					if (a[0] > b[2]) { // no overlap
						bound[0] = b[2];
						bound[2] = a[0];
					} else { // overlap
						bound[0] = a[0];
						bound[2] = b[2];
					}
				}

				bound[1] = Math.max(a[1], b[1]);
				bound[3] = Math.min(a[3], b[3]);

			} else {

				if (b[3] > a[3]) { // item 2 on top
					if (b[3] > a[1]) { // no overlap
						bound[3] = a[1];
						bound[1] = b[3];
					} else { // overlap
						bound[3] = b[3];
						bound[1] = a[1];
					}
				} else if (a[3] >= b[3]) { // item 1 on top

					if (a[3] > b[1]) { // no overlap
						bound[3] = b[1];
						bound[1] = a[3];
					} else { // overlap
						bound[3] = a[3];
						bound[1] = b[1];
					}
				}

				bound[0] = Math.min(a[0], b[0]);
				bound[2] = Math.max(a[2], b[2]);
			}
			specSingle(bound, where, size);
		}


		function specSingle(bound, where, size) {

			specsLayer.locked = false;

			// width and height
			var w = bound[2] - bound[0];
			var h = bound[1] - bound[3];

			// a & b are the horizontal or vertical positions that change
			// c is the horizontal or vertical position that doesn't change
			var a = bound[0];
			var b = bound[2];
			var c = bound[1];

			// xy='x' (horizontal measurement), xy='y' (vertical measurement)
			var xy = 'x';

			// a direction flag for placing the measurement lines.
			var dir = 1;

			switch (where) {

				case '上':
					a = bound[0];
					b = bound[2];
					c = bound[1];
					xy = 'x';
					dir = 1;
					break;

				case '右':
					a = bound[1];
					b = bound[3];
					c = bound[2];
					xy = 'y';
					dir = 1;
					break;

				case '下':
					a = bound[0];
					b = bound[2];
					c = bound[3];
					xy = 'x';
					dir = -1;
					break;

				case '左':
					a = bound[1];
					b = bound[3];
					c = bound[0];
					xy = 'y';
					dir = -1;
					break;

			}

			// create the measurement lines
			var lines = new Array();

			// horizontal measurement
			if (xy == 'x') {

				// 2 vertical lines
				lines[0] = new Array(new Array(a, c + (gap) * dir));
				lines[0].push(new Array(a, c + (gap + size) * dir));
				lines[1] = new Array(new Array(b, c + (gap) * dir));
				lines[1].push(new Array(b, c + (gap + size) * dir));

				// 1 horizontal line
				lines[2] = new Array(new Array(a, c + (gap + size - 10) * dir));
				lines[2].push(new Array(b, c + (gap + size - 10) * dir));

				// create text label
				if (where == '上') {
					var t = specLabel(w, (a + b) / 2, size - gap, color);
					t.top += c + t.height;
				} else {
					var t = specLabel(w, (a + b) / 2, lines[0][0][1], color);
					t.top -= t.height;
				}
				t.left -= t.width / 2;

				// vertical measurement
			} else {

				// 2 horizontal lines
				lines[0] = new Array(new Array(c + (gap) * dir, a));
				lines[0].push(new Array(c + (gap + size) * dir, a));
				lines[1] = new Array(new Array(c + (gap) * dir, b));
				lines[1].push(new Array(c + (gap + size) * dir, b));

				//1 vertical line
				lines[2] = new Array(new Array(c + (gap + size - 10) * dir, a));
				lines[2].push(new Array(c + (gap + size - 10) * dir, b));

				// create text label
				if (where == '左') {
					var t = specLabel(h, gap - size, (a + b) / 2, color);
					t.left -= t.width / 2 - c;
				} else {
					var t = specLabel(h, lines[0][0][0], (a + b) / 2, color);
					t.left += size;
				}
				t.top += t.height / 2;
				t.rotate(90);
				t.left -= t.width / 2;
			}

			// draw the lines
			var specgroup = new Array(t);

			for (var i = 0; i < lines.length; i++) {
				var p = doc.pathItems.add();
				p.setEntirePath(lines[i]);
				p.strokeColor = color;
				specgroup.push(p);
			}

			group(specsLayer, specgroup);

			specsLayer.locked = true;

		}


		/**
			Create a text label that specify the dimension
		*/
		function specLabel(val, x, y, color) {

			var t = doc.textFrames.add();
			t.textRange.characterAttributes.size = 18;
			t.textRange.characterAttributes.textFont = app.textFonts.getByName("SimHei");
			t.textRange.characterAttributes.alignment = StyleRunAlignmentType.center;
			t.textRange.characterAttributes.fillColor = color;

			var displayUnitsLabel = specifyDialogBox.units.value;
			var v = val;
			var unitsLabel = '';

			switch (doc.rulerUnits) {

				case RulerUnits.Picas:
					v = new UnitValue(v, "pt").as("pc");
					var vd = v - Math.floor(v);
					vd = 12 * vd;
					v = Math.floor(v) + 'p' + vd.toFixed(decimals);
					break;

				case RulerUnits.Inches:
					v = new UnitValue(v, "pt").as("in");
					v = parseFloat(v.toFixed(decimals));
					unitsLabel = "in"; // add abbreviation
					break;

				case RulerUnits.Millimeters:
					v = new UnitValue(v, "pt").as("mm");
					v = parseFloat(v.toFixed(decimals));
					unitsLabel = "mm"; // add abbreviation
					break;

				case RulerUnits.Centimeters:
					v = new UnitValue(v, "pt").as("cm");
					v = parseFloat(v.toFixed(decimals));
					unitsLabel = "cm"; // add abbreviation
					break;

				case RulerUnits.Pixels:
					v = new UnitValue(v, "pt").as("px");
					v = parseFloat(v.toFixed(decimals));
					unitsLabel = "px"; // add abbreviation
					break;

				default:
					v = new UnitValue(v, "pt").as("pt");
					v = parseFloat(v.toFixed(decimals));
					unitsLabel = "pt"; // add abbreviation
			}

			if (displayUnitsLabel) {
				t.contents = v + unitsLabel;
				if (t.width > mm2pt(v)) {
					t.contents = v;
				}
			} else {
				t.contents = v;
			}
			t.top = y;
			t.left = x;

			return t;

		}

		function mm2pt(v) {
			v = new UnitValue(v, "mm").as("pt");
			return v;
		}

		function group(layer, items) {
			var newGroup = layer.groupItems.add()
			for (var i = 0; i < items.length; i++) {
				items[i].move(newGroup, ElementPlacement.PLACEATEND)
			}
		}


		/*
		** ======================================
		** RUN SCRIPT
		** ======================================
		*/
		switch (selectedItems) {
			case 0:
				beep();
				alert('请选择 1 或 2 个项目, 然后重试.');
				break;
			case 1:
			case 2:
				specifyDialogBox.btn.addEventListener('click', startSpec);
				specifyDialogBox.show();
				break;
			default:
				beep();
				alert('您选择了 2 个以上的项目. \n请仅选择 1 或 2 个项目, 然后重试.');
				break;
		}

	} else { // No active document
		alert('没有能指定对象. \n请打开文档.')
	}
}