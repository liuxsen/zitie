import { gezi } from '../js/gezi.js';
function clss(v) {
	if (v.indexOf('+') > 0) {
		let cc = v.split('+');
		return [cc[0], '+', cc[1], '=', cc[0] * 1 + cc[1] * 1];
	} else if (v.indexOf('-') > 0) {
		let cc = v.split('-');
		return [cc[0], '-', cc[1], '=', cc[0] * 1 - cc[1] * 1];
	} else if (v.indexOf('*') > 0) {
		let cc = v.split('*');
		return [cc[0], '×', cc[1], '=', cc[0] * cc[1]];
	} else if (v.indexOf('/') > 0) {
		let cc = v.split('/');
		return [cc[0], '÷', cc[1], '=', parseInt(cc[0] / cc[1]), '…', cc[0] % cc[1]];
	} else {
		return '';
	}
}
export function makezitie(mystr, func) {
	let currstr = mystr || gcstr;
	currstr.t = 'fg';
	let gc = new Zitie(currstr);
	gezi(gc);
	gc.ssljj = Dwzh.mm2px(gc.ssljj);
	let kbg = gc.hanZi(''), kbzwg = gc.hanZi('', { showgz: false });
	gc.tkwz = gc.tkwz * 1;
	gc.fonttype = "";
	let regx = /[;；\n]/;
	let zdytm = [];
	var words = [10, 99];
	if (regx.test(gc.okwords.cds)) {
		$.each(gc.okwords.cds.split(regx), function (k, v) {
			if (v.indexOf(',') > 0) gc.okwords.cds = v;
			else zdytm.push(clss(v));
		});
	}
	if (!isNaN(gc.okwords.cds)) {
		words[1] = parseInt(gc.okwords.cds);
		if (words[1] <= 10) words[0] = 1;
	} else if (gc.okwords.cds.indexOf(',') > 0) {
		words = gc.okwords.cds.split(",").map(item => Number(item));
	}
	console.log(words);
	//if (words[1] > 9999) words[1] = 9999;
	//if (words[0] >= words[1] || words[0] < 1) words[0] = 10;
	//if (!gc.scts) gc.scts = 12;
	var mhg = gc.getRowHeight();
	let clinex = function (v) {
		return `<svg width="${gc.gzSize * 2}px" height="${gc.gzSize}px">
			<text x="${gc.gzSize * 2 - 10}" y="${gc.gzSize / 2}" style="fill:${gc.tc};font-size:${gc.gzSize / 1.5}px;text-anchor: end;">${v}</text>
			<path d="M${gc.gzSize * 2} 0 L${gc.gzSize * 2 - 4} ${gc.gzSize - 5}L${gc.gzSize * 2 - 7} ${gc.gzSize}" style="fill:none;stroke:${gc.gc};stroke-width:1px;">
			</svg>`;
	};
	let scrhtml = { html: '', h: 0 }, scrw = 0;
	let ssgshtml = function (ds) {
		ds[0] = ds[0].toString(); ds[2] = ds[2].toString(); ds[4] = ds[4].toString();
		if (ds[6]) ds[6] = ds[6].toString();
		let h = mhg * 3 + 21;
		let gs = ds[0].length;
		if (ds[1] == '÷') {
			gs = ds[0].length + 2;
			h = mhg * 4 + 32;
		} else {
			if (gs < ds[2].length + 1) gs = ds[2].length + 1;
			if (gs < ds[4].length) gs = ds[4].length;
		}
		let w = gc.getRolWidth(gs);
		if (ds[1] == '÷' && gc.ljj < 0) w -= gc.ljj * 2;
		let mkh = function (v, p = {}) {
			let re = '';
			if (!p.g) p.g = gs;
			if (!p.t) p.t = 'none';
			for (let i = 0; i < p.g; i++) {
				if (typeof v[i] != "undefined") {
					if (p.s) re += gc.hanZi(v[i], p);
					else re += kbg;//gc.hanZi(v[i]);
				} else re = kbzwg + re;
			}
			return re;
		};
		let rehtml = `<div class="borderbox" style="width:${w}px;margin:10px ${gc.ssljj}px 0 ${gc.ssljj}px;vertical-align: top;">`;
		if (ds[1] == '÷') {
			let d2l = ds[4].length;
			rehtml += mkh(ds[4]);
			let chkdl = gc.getRolWidth(gs - ds[0].length);
			if (gc.ljj > 0) chkdl -= gc.ljj * 2;
			//else chkdl += gc.ljj*2;
			rehtml += `<div style="height:1px;margin: 5px 0 0 ${chkdl}px;background:${gc.gc};"></div>`;
			rehtml += clinex(ds[2]) + mkh(ds[0], { s: 1, g: gs - 2 });
			rehtml += `<div style="height:5px;"></div>`;
			let f = 0, jfys = ds[0][0], dcw = ds[4][0] * ds[2];
			rehtml += mkh(dcw.toString(), { g: gs - ds[4].length + 1 });
			for (let o = d2l - 1; o > 0; o--) rehtml += kbzwg;
			while (jfys * 1 < dcw && typeof ds[0][f + 1] != "undefined") {
				f++;
				jfys += ds[0][f];
			}
			jfys -= dcw;
			for (let l = 1; l < d2l; l++) {
				f++;
				if (typeof ds[0][f] == "undefined") break;
				let d2l1 = d2l - l - 1;
				jfys += '' + ds[0][f];
				if (jfys * 1 < ds[2] * 1) {
					if (typeof ds[0][f + 1] != "undefined") continue;
					else break;
				}
				rehtml += `<div style="height:1px;margin:5px ${gc.getRolWidth(d2l1)}px 5px ${gc.getRolWidth(gs - jfys.length - d2l1 - 1)}px;background:${gc.gc};"></div>`;
				h += 11;

				rehtml += mkh(jfys, { g: gs - d2l1 });
				for (let o = d2l1; o > 0; o--) rehtml += kbzwg;
				h += mhg;

				rehtml += `<div style="height:5px;"></div>`;
				h += 5;
				dcw = ds[4][l] * ds[2];
				rehtml += mkh(dcw.toString(), { g: gs - d2l1 });
				for (let o = d2l1; o > 0; o--) rehtml += kbzwg;
				h += mhg;
				jfys -= dcw;
			}
			rehtml += `<div style="height:1px;margin:5px 0 5px ${gc.getRolWidth(gs - 3)}px;background:${gc.gc};"></div>`;
			rehtml += mkh(ds[6].toString());
		} else {
			rehtml += mkh(ds[0], { s: 1 });
			rehtml += gc.hanZi(ds[1], { showgz: false }) + mkh(ds[2], { s: 1, g: gs - 1 });
			rehtml += `<div style="height:1px;margin:5px 0;background:${gc.gc};"></div>`;
			let d2l = ds[2].length;
			if (ds[1] == '×' && d2l > 1) {
				for (let l = 0; l < d2l; l++) {
					let dcw = ds[2][d2l - l - 1] * ds[0];
					rehtml += mkh(dcw.toString(), { g: gs - l });
					for (let o = l; o > 0; o--) rehtml += kbzwg;
					h += mhg;
					if (l + 1 < d2l) {
						rehtml += `<div style="height:5px;"></div>`;
						h += 5;
					}
				}
				rehtml += `<div style="height:1px;margin:5px 0;background:${gc.gc};"></div>`;
				h += 11;
			}
			rehtml += mkh(ds[4]);
		}
		rehtml += `</div>`;
		if (scrw + w + gc.ssljj * 2 > gc.contw) {
			gc.addhtml(scrhtml);
			scrhtml = { html: '', h: 0 };
			scrw = 0;
		}
		if (h > scrhtml.h) scrhtml.h = h;
		scrhtml.html += rehtml;
		scrw += w + gc.ssljj * 2;
	}

	for (let i = 0; i < gc.scts; i++) {
		let jjccysf = gc.jjccysf;
		if (gc.jjccysf == '+-') {
			if (randomNum(1, 2) == 2) jjccysf = '-';
			else jjccysf = '+';
		} else if (gc.jjccysf == '×÷') {
			if (randomNum(1, 2) == 2) jjccysf = '÷';
			else jjccysf = '×';
		}
		if(zdytm[i]) ssgshtml(zdytm[i]);
		else ssgshtml(makegs(words,jjccysf));
	}
	if (scrhtml.html) gc.addhtml(scrhtml);
	if (typeof func == "function") {
		func(gc);
		return;
	}
	gc.show();
}

function makegs(p, sf) {
	let reds = [null, sf, null, '=', null];
	let aMin = p[0], aMax = p[1], bMin = p[0], bMax = p[1], maxTotal = 999999999999;
	if(p.length>3){
		bMin = p[2];
		bMax = p[3];
		if(p[4]) maxTotal = p[4];
	}else if(p[2]){
		maxTotal = p[2]==1 ? aMax : p[2];
	}
	switch (sf) {
		case '+':
			reds[0] = randomNum(aMin, Math.min(aMax, maxTotal - bMin));
			reds[2] = randomNum(bMin, Math.min(bMax, maxTotal - reds[0]));
			reds[4] = reds[0]+reds[2];
			break;
		case '-':
			reds[2] = randomNum(bMin, bMax);
			reds[0] = randomNum(Math.max(aMin, reds[2]), aMax);
			reds[4] = reds[0]-reds[2];
			break;
		case '×':
			reds[0] = randomNum(aMin, Math.min(aMax, parseInt(maxTotal / bMin)));
			reds[2] = randomNum(bMin, Math.min(bMax, parseInt(maxTotal / reds[0])));
			reds[4] = reds[0]*reds[2];
			break;
		case '÷':
			reds[0] = randomNum(aMin, aMax);
			reds[2] = randomNum(bMin, Math.min(bMax, reds[0]));
			reds[4] = parseInt(reds[0] / reds[2]);
			reds.push('…');
			reds.push(reds[0] % reds[2]);
			break;
	}
	return reds;
}