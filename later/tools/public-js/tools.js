/* QR code encoder for the WhatsApp QR tool.
 * QRCode for JavaScript, Copyright (c) 2009 Kazuhiko Arase, MIT license (http://www.d-project.com/).
 * "QR Code" is a registered trademark of DENSO WAVE INCORPORATED.
 * Bundled here from the qrcode-terminal vendor copy so no outside script is needed. */
(function () {
  var M = {};
  function req(n) { return M[n.replace("./", "")]; }
  M["QRMode"] = (function () { var module = { exports: {} }; var exports = module.exports;
module.exports = {
    MODE_NUMBER :       1 << 0,
    MODE_ALPHA_NUM :    1 << 1,
    MODE_8BIT_BYTE :    1 << 2,
    MODE_KANJI :        1 << 3
};

  return module.exports; })();
  M["QRMath"] = (function () { var module = { exports: {} }; var exports = module.exports;
var QRMath = {

	glog : function(n) {
	
		if (n < 1) {
			throw new Error("glog(" + n + ")");
		}
		
		return QRMath.LOG_TABLE[n];
	},
	
	gexp : function(n) {
	
		while (n < 0) {
			n += 255;
		}
	
		while (n >= 256) {
			n -= 255;
		}
	
		return QRMath.EXP_TABLE[n];
	},
	
	EXP_TABLE : new Array(256),
	
	LOG_TABLE : new Array(256)

};
	
for (var i = 0; i < 8; i++) {
	QRMath.EXP_TABLE[i] = 1 << i;
}
for (var i = 8; i < 256; i++) {
	QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4]
		^ QRMath.EXP_TABLE[i - 5]
		^ QRMath.EXP_TABLE[i - 6]
		^ QRMath.EXP_TABLE[i - 8];
}
for (var i = 0; i < 255; i++) {
	QRMath.LOG_TABLE[QRMath.EXP_TABLE[i] ] = i;
}

module.exports = QRMath;

  return module.exports; })();
  M["QRPolynomial"] = (function () { var module = { exports: {} }; var exports = module.exports;
var QRMath = req('./QRMath');

function QRPolynomial(num, shift) {
	if (num.length === undefined) {
		throw new Error(num.length + "/" + shift);
	}

	var offset = 0;

	while (offset < num.length && num[offset] === 0) {
		offset++;
	}

	this.num = new Array(num.length - offset + shift);
	for (var i = 0; i < num.length - offset; i++) {
		this.num[i] = num[i + offset];
	}
}

QRPolynomial.prototype = {

	get : function(index) {
		return this.num[index];
	},
	
	getLength : function() {
		return this.num.length;
	},
	
	multiply : function(e) {
	
		var num = new Array(this.getLength() + e.getLength() - 1);
	
		for (var i = 0; i < this.getLength(); i++) {
			for (var j = 0; j < e.getLength(); j++) {
				num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i) ) + QRMath.glog(e.get(j) ) );
			}
		}
	
		return new QRPolynomial(num, 0);
	},
	
	mod : function(e) {
	
		if (this.getLength() - e.getLength() < 0) {
			return this;
		}
	
		var ratio = QRMath.glog(this.get(0) ) - QRMath.glog(e.get(0) );
	
		var num = new Array(this.getLength() );
		
		for (var i = 0; i < this.getLength(); i++) {
			num[i] = this.get(i);
		}
		
		for (var x = 0; x < e.getLength(); x++) {
			num[x] ^= QRMath.gexp(QRMath.glog(e.get(x) ) + ratio);
		}
	
		// recursive call
		return new QRPolynomial(num, 0).mod(e);
	}
};

module.exports = QRPolynomial;

  return module.exports; })();
  M["QRMaskPattern"] = (function () { var module = { exports: {} }; var exports = module.exports;
module.exports = {
	PATTERN000 : 0,
	PATTERN001 : 1,
	PATTERN010 : 2,
	PATTERN011 : 3,
	PATTERN100 : 4,
	PATTERN101 : 5,
	PATTERN110 : 6,
	PATTERN111 : 7
};

  return module.exports; })();
  M["QRErrorCorrectLevel"] = (function () { var module = { exports: {} }; var exports = module.exports;
module.exports = {
	L : 1,
	M : 0,
	Q : 3,
	H : 2
};


  return module.exports; })();
  M["QRRSBlock"] = (function () { var module = { exports: {} }; var exports = module.exports;
var QRErrorCorrectLevel = req('./QRErrorCorrectLevel');

function QRRSBlock(totalCount, dataCount) {
	this.totalCount = totalCount;
	this.dataCount  = dataCount;
}

QRRSBlock.RS_BLOCK_TABLE = [

	// L
	// M
	// Q
	// H

	// 1
	[1, 26, 19],
	[1, 26, 16],
	[1, 26, 13],
	[1, 26, 9],
	
	// 2
	[1, 44, 34],
	[1, 44, 28],
	[1, 44, 22],
	[1, 44, 16],

	// 3
	[1, 70, 55],
	[1, 70, 44],
	[2, 35, 17],
	[2, 35, 13],

	// 4		
	[1, 100, 80],
	[2, 50, 32],
	[2, 50, 24],
	[4, 25, 9],
	
	// 5
	[1, 134, 108],
	[2, 67, 43],
	[2, 33, 15, 2, 34, 16],
	[2, 33, 11, 2, 34, 12],
	
	// 6
	[2, 86, 68],
	[4, 43, 27],
	[4, 43, 19],
	[4, 43, 15],
	
	// 7		
	[2, 98, 78],
	[4, 49, 31],
	[2, 32, 14, 4, 33, 15],
	[4, 39, 13, 1, 40, 14],
	
	// 8
	[2, 121, 97],
	[2, 60, 38, 2, 61, 39],
	[4, 40, 18, 2, 41, 19],
	[4, 40, 14, 2, 41, 15],
	
	// 9
	[2, 146, 116],
	[3, 58, 36, 2, 59, 37],
	[4, 36, 16, 4, 37, 17],
	[4, 36, 12, 4, 37, 13],
	
	// 10		
	[2, 86, 68, 2, 87, 69],
	[4, 69, 43, 1, 70, 44],
	[6, 43, 19, 2, 44, 20],
	[6, 43, 15, 2, 44, 16],

	// 11
	[4, 101, 81],
	[1, 80, 50, 4, 81, 51],
	[4, 50, 22, 4, 51, 23],
	[3, 36, 12, 8, 37, 13],

	// 12
	[2, 116, 92, 2, 117, 93],
	[6, 58, 36, 2, 59, 37],
	[4, 46, 20, 6, 47, 21],
	[7, 42, 14, 4, 43, 15],

	// 13
	[4, 133, 107],
	[8, 59, 37, 1, 60, 38],
	[8, 44, 20, 4, 45, 21],
	[12, 33, 11, 4, 34, 12],

	// 14
	[3, 145, 115, 1, 146, 116],
	[4, 64, 40, 5, 65, 41],
	[11, 36, 16, 5, 37, 17],
	[11, 36, 12, 5, 37, 13],

	// 15
	[5, 109, 87, 1, 110, 88],
	[5, 65, 41, 5, 66, 42],
	[5, 54, 24, 7, 55, 25],
	[11, 36, 12],

	// 16
	[5, 122, 98, 1, 123, 99],
	[7, 73, 45, 3, 74, 46],
	[15, 43, 19, 2, 44, 20],
	[3, 45, 15, 13, 46, 16],

	// 17
	[1, 135, 107, 5, 136, 108],
	[10, 74, 46, 1, 75, 47],
	[1, 50, 22, 15, 51, 23],
	[2, 42, 14, 17, 43, 15],

	// 18
	[5, 150, 120, 1, 151, 121],
	[9, 69, 43, 4, 70, 44],
	[17, 50, 22, 1, 51, 23],
	[2, 42, 14, 19, 43, 15],

	// 19
	[3, 141, 113, 4, 142, 114],
	[3, 70, 44, 11, 71, 45],
	[17, 47, 21, 4, 48, 22],
	[9, 39, 13, 16, 40, 14],

	// 20
	[3, 135, 107, 5, 136, 108],
	[3, 67, 41, 13, 68, 42],
	[15, 54, 24, 5, 55, 25],
	[15, 43, 15, 10, 44, 16],

	// 21
	[4, 144, 116, 4, 145, 117],
	[17, 68, 42],
	[17, 50, 22, 6, 51, 23],
	[19, 46, 16, 6, 47, 17],

	// 22
	[2, 139, 111, 7, 140, 112],
	[17, 74, 46],
	[7, 54, 24, 16, 55, 25],
	[34, 37, 13],

	// 23
	[4, 151, 121, 5, 152, 122],
	[4, 75, 47, 14, 76, 48],
	[11, 54, 24, 14, 55, 25],
	[16, 45, 15, 14, 46, 16],

	// 24
	[6, 147, 117, 4, 148, 118],
	[6, 73, 45, 14, 74, 46],
	[11, 54, 24, 16, 55, 25],
	[30, 46, 16, 2, 47, 17],

	// 25
	[8, 132, 106, 4, 133, 107],
	[8, 75, 47, 13, 76, 48],
	[7, 54, 24, 22, 55, 25],
	[22, 45, 15, 13, 46, 16],

	// 26
	[10, 142, 114, 2, 143, 115],
	[19, 74, 46, 4, 75, 47],
	[28, 50, 22, 6, 51, 23],
	[33, 46, 16, 4, 47, 17],

	// 27
	[8, 152, 122, 4, 153, 123],
	[22, 73, 45, 3, 74, 46],
	[8, 53, 23, 26, 54, 24],
	[12, 45, 15, 28, 46, 16],

	// 28
	[3, 147, 117, 10, 148, 118],
	[3, 73, 45, 23, 74, 46],
	[4, 54, 24, 31, 55, 25],
	[11, 45, 15, 31, 46, 16],

	// 29
	[7, 146, 116, 7, 147, 117],
	[21, 73, 45, 7, 74, 46],
	[1, 53, 23, 37, 54, 24],
	[19, 45, 15, 26, 46, 16],

	// 30
	[5, 145, 115, 10, 146, 116],
	[19, 75, 47, 10, 76, 48],
	[15, 54, 24, 25, 55, 25],
	[23, 45, 15, 25, 46, 16],

	// 31
	[13, 145, 115, 3, 146, 116],
	[2, 74, 46, 29, 75, 47],
	[42, 54, 24, 1, 55, 25],
	[23, 45, 15, 28, 46, 16],

	// 32
	[17, 145, 115],
	[10, 74, 46, 23, 75, 47],
	[10, 54, 24, 35, 55, 25],
	[19, 45, 15, 35, 46, 16],

	// 33
	[17, 145, 115, 1, 146, 116],
	[14, 74, 46, 21, 75, 47],
	[29, 54, 24, 19, 55, 25],
	[11, 45, 15, 46, 46, 16],

	// 34
	[13, 145, 115, 6, 146, 116],
	[14, 74, 46, 23, 75, 47],
	[44, 54, 24, 7, 55, 25],
	[59, 46, 16, 1, 47, 17],

	// 35
	[12, 151, 121, 7, 152, 122],
	[12, 75, 47, 26, 76, 48],
	[39, 54, 24, 14, 55, 25],
	[22, 45, 15, 41, 46, 16],

	// 36
	[6, 151, 121, 14, 152, 122],
	[6, 75, 47, 34, 76, 48],
	[46, 54, 24, 10, 55, 25],
	[2, 45, 15, 64, 46, 16],

	// 37
	[17, 152, 122, 4, 153, 123],
	[29, 74, 46, 14, 75, 47],
	[49, 54, 24, 10, 55, 25],
	[24, 45, 15, 46, 46, 16],

	// 38
	[4, 152, 122, 18, 153, 123],
	[13, 74, 46, 32, 75, 47],
	[48, 54, 24, 14, 55, 25],
	[42, 45, 15, 32, 46, 16],

	// 39
	[20, 147, 117, 4, 148, 118],
	[40, 75, 47, 7, 76, 48],
	[43, 54, 24, 22, 55, 25],
	[10, 45, 15, 67, 46, 16],

	// 40
	[19, 148, 118, 6, 149, 119],
	[18, 75, 47, 31, 76, 48],
	[34, 54, 24, 34, 55, 25],
	[20, 45, 15, 61, 46, 16]
];

QRRSBlock.getRSBlocks = function(typeNumber, errorCorrectLevel) {
	
	var rsBlock = QRRSBlock.getRsBlockTable(typeNumber, errorCorrectLevel);
	
	if (rsBlock === undefined) {
		throw new Error("bad rs block @ typeNumber:" + typeNumber + "/errorCorrectLevel:" + errorCorrectLevel);
	}

	var length = rsBlock.length / 3;
	
	var list = [];
	
	for (var i = 0; i < length; i++) {

		var count = rsBlock[i * 3 + 0];
		var totalCount = rsBlock[i * 3 + 1];
		var dataCount  = rsBlock[i * 3 + 2];

		for (var j = 0; j < count; j++) {
			list.push(new QRRSBlock(totalCount, dataCount) );	
		}
	}
	
	return list;
};

QRRSBlock.getRsBlockTable = function(typeNumber, errorCorrectLevel) {

	switch(errorCorrectLevel) {
	case QRErrorCorrectLevel.L :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
	case QRErrorCorrectLevel.M :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
	case QRErrorCorrectLevel.Q :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
	case QRErrorCorrectLevel.H :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
	default :
		return undefined;
	}
};

module.exports = QRRSBlock;

  return module.exports; })();
  M["QRBitBuffer"] = (function () { var module = { exports: {} }; var exports = module.exports;
function QRBitBuffer() {
	this.buffer = [];
	this.length = 0;
}

QRBitBuffer.prototype = {

	get : function(index) {
		var bufIndex = Math.floor(index / 8);
		return ( (this.buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
	},
	
	put : function(num, length) {
		for (var i = 0; i < length; i++) {
			this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
		}
	},
	
	getLengthInBits : function() {
		return this.length;
	},
	
	putBit : function(bit) {
	
		var bufIndex = Math.floor(this.length / 8);
		if (this.buffer.length <= bufIndex) {
			this.buffer.push(0);
		}
	
		if (bit) {
			this.buffer[bufIndex] |= (0x80 >>> (this.length % 8) );
		}
	
		this.length++;
	}
};

module.exports = QRBitBuffer;

  return module.exports; })();
  M["QR8bitByte"] = (function () { var module = { exports: {} }; var exports = module.exports;
var QRMode = req('./QRMode');

function QR8bitByte(data) {
	this.mode = QRMode.MODE_8BIT_BYTE;
	this.data = data;
}

QR8bitByte.prototype = {

	getLength : function() {
		return this.data.length;
	},
	
	write : function(buffer) {
		for (var i = 0; i < this.data.length; i++) {
			// not JIS ...
			buffer.put(this.data.charCodeAt(i), 8);
		}
	}
};

module.exports = QR8bitByte;

  return module.exports; })();
  M["QRUtil"] = (function () { var module = { exports: {} }; var exports = module.exports;
var QRMode = req('./QRMode');
var QRPolynomial = req('./QRPolynomial');
var QRMath = req('./QRMath');
var QRMaskPattern = req('./QRMaskPattern');

var QRUtil = {

    PATTERN_POSITION_TABLE : [
        [],
        [6, 18],
        [6, 22],
        [6, 26],
        [6, 30],
        [6, 34],
        [6, 22, 38],
        [6, 24, 42],
        [6, 26, 46],
        [6, 28, 50],
        [6, 30, 54],        
        [6, 32, 58],
        [6, 34, 62],
        [6, 26, 46, 66],
        [6, 26, 48, 70],
        [6, 26, 50, 74],
        [6, 30, 54, 78],
        [6, 30, 56, 82],
        [6, 30, 58, 86],
        [6, 34, 62, 90],
        [6, 28, 50, 72, 94],
        [6, 26, 50, 74, 98],
        [6, 30, 54, 78, 102],
        [6, 28, 54, 80, 106],
        [6, 32, 58, 84, 110],
        [6, 30, 58, 86, 114],
        [6, 34, 62, 90, 118],
        [6, 26, 50, 74, 98, 122],
        [6, 30, 54, 78, 102, 126],
        [6, 26, 52, 78, 104, 130],
        [6, 30, 56, 82, 108, 134],
        [6, 34, 60, 86, 112, 138],
        [6, 30, 58, 86, 114, 142],
        [6, 34, 62, 90, 118, 146],
        [6, 30, 54, 78, 102, 126, 150],
        [6, 24, 50, 76, 102, 128, 154],
        [6, 28, 54, 80, 106, 132, 158],
        [6, 32, 58, 84, 110, 136, 162],
        [6, 26, 54, 82, 110, 138, 166],
        [6, 30, 58, 86, 114, 142, 170]
    ],

    G15 : (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0),
    G18 : (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0),
    G15_MASK : (1 << 14) | (1 << 12) | (1 << 10)    | (1 << 4) | (1 << 1),

    getBCHTypeInfo : function(data) {
        var d = data << 10;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) >= 0) {
            d ^= (QRUtil.G15 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) ) );    
        }
        return ( (data << 10) | d) ^ QRUtil.G15_MASK;
    },

    getBCHTypeNumber : function(data) {
        var d = data << 12;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) >= 0) {
            d ^= (QRUtil.G18 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) ) );    
        }
        return (data << 12) | d;
    },

    getBCHDigit : function(data) {

        var digit = 0;

        while (data !== 0) {
            digit++;
            data >>>= 1;
        }

        return digit;
    },

    getPatternPosition : function(typeNumber) {
        return QRUtil.PATTERN_POSITION_TABLE[typeNumber - 1];
    },

    getMask : function(maskPattern, i, j) {
        
        switch (maskPattern) {
            
        case QRMaskPattern.PATTERN000 : return (i + j) % 2 === 0;
        case QRMaskPattern.PATTERN001 : return i % 2 === 0;
        case QRMaskPattern.PATTERN010 : return j % 3 === 0;
        case QRMaskPattern.PATTERN011 : return (i + j) % 3 === 0;
        case QRMaskPattern.PATTERN100 : return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 === 0;
        case QRMaskPattern.PATTERN101 : return (i * j) % 2 + (i * j) % 3 === 0;
        case QRMaskPattern.PATTERN110 : return ( (i * j) % 2 + (i * j) % 3) % 2 === 0;
        case QRMaskPattern.PATTERN111 : return ( (i * j) % 3 + (i + j) % 2) % 2 === 0;

        default :
            throw new Error("bad maskPattern:" + maskPattern);
        }
    },

    getErrorCorrectPolynomial : function(errorCorrectLength) {

        var a = new QRPolynomial([1], 0);

        for (var i = 0; i < errorCorrectLength; i++) {
            a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0) );
        }

        return a;
    },

    getLengthInBits : function(mode, type) {

        if (1 <= type && type < 10) {

            // 1 - 9

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 10;
            case QRMode.MODE_ALPHA_NUM  : return 9;
            case QRMode.MODE_8BIT_BYTE  : return 8;
            case QRMode.MODE_KANJI      : return 8;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 27) {

            // 10 - 26

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 12;
            case QRMode.MODE_ALPHA_NUM  : return 11;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 10;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 41) {

            // 27 - 40

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 14;
            case QRMode.MODE_ALPHA_NUM  : return 13;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 12;
            default :
                throw new Error("mode:" + mode);
            }

        } else {
            throw new Error("type:" + type);
        }
    },

    getLostPoint : function(qrCode) {
        
        var moduleCount = qrCode.getModuleCount();
        var lostPoint = 0;
        var row = 0; 
        var col = 0;

        
        // LEVEL1
        
        for (row = 0; row < moduleCount; row++) {

            for (col = 0; col < moduleCount; col++) {

                var sameCount = 0;
                var dark = qrCode.isDark(row, col);

                for (var r = -1; r <= 1; r++) {

                    if (row + r < 0 || moduleCount <= row + r) {
                        continue;
                    }

                    for (var c = -1; c <= 1; c++) {

                        if (col + c < 0 || moduleCount <= col + c) {
                            continue;
                        }

                        if (r === 0 && c === 0) {
                            continue;
                        }

                        if (dark === qrCode.isDark(row + r, col + c) ) {
                            sameCount++;
                        }
                    }
                }

                if (sameCount > 5) {
                    lostPoint += (3 + sameCount - 5);
                }
            }
        }

        // LEVEL2

        for (row = 0; row < moduleCount - 1; row++) {
            for (col = 0; col < moduleCount - 1; col++) {
                var count = 0;
                if (qrCode.isDark(row,     col    ) ) count++;
                if (qrCode.isDark(row + 1, col    ) ) count++;
                if (qrCode.isDark(row,     col + 1) ) count++;
                if (qrCode.isDark(row + 1, col + 1) ) count++;
                if (count === 0 || count === 4) {
                    lostPoint += 3;
                }
            }
        }

        // LEVEL3

        for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount - 6; col++) {
                if (qrCode.isDark(row, col) && 
                        !qrCode.isDark(row, col + 1) && 
                         qrCode.isDark(row, col + 2) && 
                         qrCode.isDark(row, col + 3) && 
                         qrCode.isDark(row, col + 4) && 
                        !qrCode.isDark(row, col + 5) && 
                         qrCode.isDark(row, col + 6) ) {
                    lostPoint += 40;
                }
            }
        }

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount - 6; row++) {
                if (qrCode.isDark(row, col) &&
                        !qrCode.isDark(row + 1, col) &&
                         qrCode.isDark(row + 2, col) &&
                         qrCode.isDark(row + 3, col) &&
                         qrCode.isDark(row + 4, col) &&
                        !qrCode.isDark(row + 5, col) &&
                         qrCode.isDark(row + 6, col) ) {
                    lostPoint += 40;
                }
            }
        }

        // LEVEL4
        
        var darkCount = 0;

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount; row++) {
                if (qrCode.isDark(row, col) ) {
                    darkCount++;
                }
            }
        }
        
        var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
        lostPoint += ratio * 10;

        return lostPoint;       
    }

};

module.exports = QRUtil;

  return module.exports; })();
  M["index"] = (function () { var module = { exports: {} }; var exports = module.exports;
//---------------------------------------------------------------------
// QRCode for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//   http://www.opensource.org/licenses/mit-license.php
//
// The word "QR Code" is registered trademark of 
// DENSO WAVE INCORPORATED
//   http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------
// Modified to work in node for this project (and some refactoring)
//---------------------------------------------------------------------

var QR8bitByte = req('./QR8bitByte');
var QRUtil = req('./QRUtil');
var QRPolynomial = req('./QRPolynomial');
var QRRSBlock = req('./QRRSBlock');
var QRBitBuffer = req('./QRBitBuffer');

function QRCode(typeNumber, errorCorrectLevel) {
	this.typeNumber = typeNumber;
	this.errorCorrectLevel = errorCorrectLevel;
	this.modules = null;
	this.moduleCount = 0;
	this.dataCache = null;
	this.dataList = [];
}

QRCode.prototype = {
	
	addData : function(data) {
		var newData = new QR8bitByte(data);
		this.dataList.push(newData);
		this.dataCache = null;
	},
	
	isDark : function(row, col) {
		if (row < 0 || this.moduleCount <= row || col < 0 || this.moduleCount <= col) {
			throw new Error(row + "," + col);
		}
		return this.modules[row][col];
	},

	getModuleCount : function() {
		return this.moduleCount;
	},
	
	make : function() {
		// Calculate automatically typeNumber if provided is < 1
		if (this.typeNumber < 1 ){
			var typeNumber = 1;
			for (typeNumber = 1; typeNumber < 40; typeNumber++) {
				var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, this.errorCorrectLevel);

				var buffer = new QRBitBuffer();
				var totalDataCount = 0;
				for (var i = 0; i < rsBlocks.length; i++) {
					totalDataCount += rsBlocks[i].dataCount;
				}

				for (var x = 0; x < this.dataList.length; x++) {
					var data = this.dataList[x];
					buffer.put(data.mode, 4);
					buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
					data.write(buffer);
				}
				if (buffer.getLengthInBits() <= totalDataCount * 8)
					break;
			}
			this.typeNumber = typeNumber;
		}
		this.makeImpl(false, this.getBestMaskPattern() );
	},
	
	makeImpl : function(test, maskPattern) {
		
		this.moduleCount = this.typeNumber * 4 + 17;
		this.modules = new Array(this.moduleCount);
		
		for (var row = 0; row < this.moduleCount; row++) {
			
			this.modules[row] = new Array(this.moduleCount);
			
			for (var col = 0; col < this.moduleCount; col++) {
				this.modules[row][col] = null;//(col + row) % 3;
			}
		}
	
		this.setupPositionProbePattern(0, 0);
		this.setupPositionProbePattern(this.moduleCount - 7, 0);
		this.setupPositionProbePattern(0, this.moduleCount - 7);
		this.setupPositionAdjustPattern();
		this.setupTimingPattern();
		this.setupTypeInfo(test, maskPattern);
		
		if (this.typeNumber >= 7) {
			this.setupTypeNumber(test);
		}
	
		if (this.dataCache === null) {
			this.dataCache = QRCode.createData(this.typeNumber, this.errorCorrectLevel, this.dataList);
		}
	
		this.mapData(this.dataCache, maskPattern);
	},

	setupPositionProbePattern : function(row, col)  {
		
		for (var r = -1; r <= 7; r++) {
			
			if (row + r <= -1 || this.moduleCount <= row + r) continue;
			
			for (var c = -1; c <= 7; c++) {
				
				if (col + c <= -1 || this.moduleCount <= col + c) continue;
				
				if ( (0 <= r && r <= 6 && (c === 0 || c === 6) ) || 
                     (0 <= c && c <= 6 && (r === 0 || r === 6) ) || 
                     (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
					this.modules[row + r][col + c] = true;
				} else {
					this.modules[row + r][col + c] = false;
				}
			}		
		}		
	},
	
	getBestMaskPattern : function() {
	
		var minLostPoint = 0;
		var pattern = 0;
	
		for (var i = 0; i < 8; i++) {
			
			this.makeImpl(true, i);
	
			var lostPoint = QRUtil.getLostPoint(this);
	
			if (i === 0 || minLostPoint >  lostPoint) {
				minLostPoint = lostPoint;
				pattern = i;
			}
		}
	
		return pattern;
	},
	
	createMovieClip : function(target_mc, instance_name, depth) {
	
		var qr_mc = target_mc.createEmptyMovieClip(instance_name, depth);
		var cs = 1;
	
		this.make();

		for (var row = 0; row < this.modules.length; row++) {
			
			var y = row * cs;
			
			for (var col = 0; col < this.modules[row].length; col++) {
	
				var x = col * cs;
				var dark = this.modules[row][col];
			
				if (dark) {
					qr_mc.beginFill(0, 100);
					qr_mc.moveTo(x, y);
					qr_mc.lineTo(x + cs, y);
					qr_mc.lineTo(x + cs, y + cs);
					qr_mc.lineTo(x, y + cs);
					qr_mc.endFill();
				}
			}
		}
		
		return qr_mc;
	},

	setupTimingPattern : function() {
		
		for (var r = 8; r < this.moduleCount - 8; r++) {
			if (this.modules[r][6] !== null) {
				continue;
			}
			this.modules[r][6] = (r % 2 === 0);
		}
	
		for (var c = 8; c < this.moduleCount - 8; c++) {
			if (this.modules[6][c] !== null) {
				continue;
			}
			this.modules[6][c] = (c % 2 === 0);
		}
	},
	
	setupPositionAdjustPattern : function() {
	
		var pos = QRUtil.getPatternPosition(this.typeNumber);
		
		for (var i = 0; i < pos.length; i++) {
		
			for (var j = 0; j < pos.length; j++) {
			
				var row = pos[i];
				var col = pos[j];
				
				if (this.modules[row][col] !== null) {
					continue;
				}
				
				for (var r = -2; r <= 2; r++) {
				
					for (var c = -2; c <= 2; c++) {
					
						if (Math.abs(r) === 2 || 
                            Math.abs(c) === 2 ||
                            (r === 0 && c === 0) ) {
							this.modules[row + r][col + c] = true;
						} else {
							this.modules[row + r][col + c] = false;
						}
					}
				}
			}
		}
	},
	
	setupTypeNumber : function(test) {
	
		var bits = QRUtil.getBCHTypeNumber(this.typeNumber);
        var mod;
	
		for (var i = 0; i < 18; i++) {
			mod = (!test && ( (bits >> i) & 1) === 1);
			this.modules[Math.floor(i / 3)][i % 3 + this.moduleCount - 8 - 3] = mod;
		}
	
		for (var x = 0; x < 18; x++) {
			mod = (!test && ( (bits >> x) & 1) === 1);
			this.modules[x % 3 + this.moduleCount - 8 - 3][Math.floor(x / 3)] = mod;
		}
	},
	
	setupTypeInfo : function(test, maskPattern) {
	
		var data = (this.errorCorrectLevel << 3) | maskPattern;
		var bits = QRUtil.getBCHTypeInfo(data);
        var mod;
	
		// vertical		
		for (var v = 0; v < 15; v++) {
	
			mod = (!test && ( (bits >> v) & 1) === 1);
	
			if (v < 6) {
				this.modules[v][8] = mod;
			} else if (v < 8) {
				this.modules[v + 1][8] = mod;
			} else {
				this.modules[this.moduleCount - 15 + v][8] = mod;
			}
		}
	
		// horizontal
		for (var h = 0; h < 15; h++) {
	
			mod = (!test && ( (bits >> h) & 1) === 1);
			
			if (h < 8) {
				this.modules[8][this.moduleCount - h - 1] = mod;
			} else if (h < 9) {
				this.modules[8][15 - h - 1 + 1] = mod;
			} else {
				this.modules[8][15 - h - 1] = mod;
			}
		}
	
		// fixed module
		this.modules[this.moduleCount - 8][8] = (!test);
	
	},
	
	mapData : function(data, maskPattern) {
		
		var inc = -1;
		var row = this.moduleCount - 1;
		var bitIndex = 7;
		var byteIndex = 0;
		
		for (var col = this.moduleCount - 1; col > 0; col -= 2) {
	
			if (col === 6) col--;
	
			while (true) {
	
				for (var c = 0; c < 2; c++) {
					
					if (this.modules[row][col - c] === null) {
						
						var dark = false;
	
						if (byteIndex < data.length) {
							dark = ( ( (data[byteIndex] >>> bitIndex) & 1) === 1);
						}
	
						var mask = QRUtil.getMask(maskPattern, row, col - c);
	
						if (mask) {
							dark = !dark;
						}
						
						this.modules[row][col - c] = dark;
						bitIndex--;
	
						if (bitIndex === -1) {
							byteIndex++;
							bitIndex = 7;
						}
					}
				}
								
				row += inc;
	
				if (row < 0 || this.moduleCount <= row) {
					row -= inc;
					inc = -inc;
					break;
				}
			}
		}
		
	}

};

QRCode.PAD0 = 0xEC;
QRCode.PAD1 = 0x11;

QRCode.createData = function(typeNumber, errorCorrectLevel, dataList) {
	
	var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel);
	
	var buffer = new QRBitBuffer();
	
	for (var i = 0; i < dataList.length; i++) {
		var data = dataList[i];
		buffer.put(data.mode, 4);
		buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
		data.write(buffer);
	}

	// calc num max data.
	var totalDataCount = 0;
	for (var x = 0; x < rsBlocks.length; x++) {
		totalDataCount += rsBlocks[x].dataCount;
	}

	if (buffer.getLengthInBits() > totalDataCount * 8) {
		throw new Error("code length overflow. (" + 
            buffer.getLengthInBits() + 
            ">" +  
            totalDataCount * 8 + 
            ")");
	}

	// end code
	if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
		buffer.put(0, 4);
	}

	// padding
	while (buffer.getLengthInBits() % 8 !== 0) {
		buffer.putBit(false);
	}

	// padding
	while (true) {
		
		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD0, 8);
		
		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD1, 8);
	}

	return QRCode.createBytes(buffer, rsBlocks);
};

QRCode.createBytes = function(buffer, rsBlocks) {

	var offset = 0;
	
	var maxDcCount = 0;
	var maxEcCount = 0;
	
	var dcdata = new Array(rsBlocks.length);
	var ecdata = new Array(rsBlocks.length);
	
	for (var r = 0; r < rsBlocks.length; r++) {

		var dcCount = rsBlocks[r].dataCount;
		var ecCount = rsBlocks[r].totalCount - dcCount;

		maxDcCount = Math.max(maxDcCount, dcCount);
		maxEcCount = Math.max(maxEcCount, ecCount);
		
		dcdata[r] = new Array(dcCount);
		
		for (var i = 0; i < dcdata[r].length; i++) {
			dcdata[r][i] = 0xff & buffer.buffer[i + offset];
		}
		offset += dcCount;
		
		var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
		var rawPoly = new QRPolynomial(dcdata[r], rsPoly.getLength() - 1);

		var modPoly = rawPoly.mod(rsPoly);
		ecdata[r] = new Array(rsPoly.getLength() - 1);
		for (var x = 0; x < ecdata[r].length; x++) {
            var modIndex = x + modPoly.getLength() - ecdata[r].length;
			ecdata[r][x] = (modIndex >= 0)? modPoly.get(modIndex) : 0;
		}

	}
	
	var totalCodeCount = 0;
	for (var y = 0; y < rsBlocks.length; y++) {
		totalCodeCount += rsBlocks[y].totalCount;
	}

	var data = new Array(totalCodeCount);
	var index = 0;

	for (var z = 0; z < maxDcCount; z++) {
		for (var s = 0; s < rsBlocks.length; s++) {
			if (z < dcdata[s].length) {
				data[index++] = dcdata[s][z];
			}
		}
	}

	for (var xx = 0; xx < maxEcCount; xx++) {
		for (var t = 0; t < rsBlocks.length; t++) {
			if (xx < ecdata[t].length) {
				data[index++] = ecdata[t][xx];
			}
		}
	}

	return data;

};

module.exports = QRCode;

  return module.exports; })();
  var QRCode = M["index"], ECL = M["QRErrorCorrectLevel"];
  // same call shape as the qrcode-generator library: qrcode(typeNumber, "L"|"M"|"Q"|"H")
  window.qrcode = function (typeNumber, level) {
    var q = new QRCode(typeNumber > 0 ? typeNumber : -1, ECL[level] !== undefined ? ECL[level] : ECL.M);
    return {
      addData: function (d) { q.addData(unescape(encodeURIComponent(String(d)))); },
      make: function () { q.make(); },
      getModuleCount: function () { return q.getModuleCount(); },
      isDark: function (r, c) { return q.isDark(r, c); }
    };
  };
})();

/* Steward Eye: free tools behaviour. Generated from the approved design; edit with care.
   Everything runs in the visitor's browser. Only the content-ideas form sends data (to /api/leads). */
(function(){
  const $ = id => document.getElementById(id);

  const ROOT = document.getElementById('svc-root') || document.documentElement;
  const cssVar = (n, d) => (getComputedStyle(ROOT).getPropertyValue(n) || '').trim() || d;
  const UF = cssVar('--font-urbanist', "'Urbanist'");
  const SIGF = { 'Caveat': cssVar('--font-caveat', "'Caveat'"), 'Dancing Script': cssVar('--font-dancing', "'Dancing Script'"), 'Homemade Apple': cssVar('--font-homemade', "'Homemade Apple'") };
  const fam = n => SIGF[n] || `'${n}'`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let tt; const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2400); };
  const store = { get(k, d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } }, set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch(e){ return false; } } };
  const seg = (el, opts, val, on) => { el.innerHTML = opts.map(o => `<button type="button" data-v="${esc(o[0])}" aria-pressed="${o[0] === val}">${esc(o[1])}</button>`).join(''); el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; el.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); on(b.dataset.v); }); };
  /* ================= DOWNLOADS ================= */
  // Everything is made in the visitor's browser. Nothing they type is uploaded.
  const used = tool => { try { window.SE && SE.track('tool', { tool }); } catch(e){} };
  const slug = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'file';
  function saveBlob(blob, name){
    const u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
  }
  const canvasBlob = c => new Promise(r => c.toBlob(r, 'image/png'));
  // decoded by hand: the page's security policy doesn't let fetch() read data: addresses
  const dataUrlBlob = async u => { const [h, b64] = u.split(','), bin = atob(b64), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type:(h.match(/data:([^;]+)/) || [])[1] || 'image/png' }); };
  // PDFs: the browser's own Save as PDF, showing only the paper
  function printOnly(node, title){
    const box = $('se-print'); box.innerHTML = ''; box.appendChild(node);
    const old = document.title; document.title = title;
    const done = () => { box.innerHTML = ''; document.title = old; removeEventListener('afterprint', done); };
    addEventListener('afterprint', done);
    const imgs = [...box.querySelectorAll('img')].filter(i => !i.complete);
    Promise.all(imgs.map(i => new Promise(r => { i.onload = i.onerror = r; }))).then(() => setTimeout(() => print(), 60));
  }
  // ZIP without compression (PNGs are already compressed)
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++){ let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function makeZip(files){
    const enc = new TextEncoder(), parts = [], central = []; let off = 0;
    const d = new Date(), dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)), dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate());
    for (const f of files){
      const nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
      const h = new DataView(new ArrayBuffer(30));
      [[0,0x04034b50,4],[4,20,2],[6,0x0800,2],[8,0,2],[10,dt,2],[12,dd,2],[14,crc,4],[18,sz,4],[22,sz,4],[26,nm.length,2],[28,0,2]].forEach(([o,v,l]) => l === 4 ? h.setUint32(o, v, true) : h.setUint16(o, v, true));
      parts.push(new Uint8Array(h.buffer), nm, f.data);
      const c = new DataView(new ArrayBuffer(46));
      [[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0x0800,2],[10,0,2],[12,dt,2],[14,dd,2],[16,crc,4],[20,sz,4],[24,sz,4],[28,nm.length,2],[30,0,2],[32,0,2],[34,0,2],[36,0,2],[38,0,4],[42,off,4]].forEach(([o,v,l]) => l === 4 ? c.setUint32(o, v, true) : c.setUint16(o, v, true));
      central.push(new Uint8Array(c.buffer), nm);
      off += 30 + nm.length + sz;
    }
    const cs = central.reduce((a, p) => a + p.length, 0), e = new DataView(new ArrayBuffer(22));
    [[0,0x06054b50,4],[4,0,2],[6,0,2],[8,files.length,2],[10,files.length,2],[12,cs,4],[16,off,4],[20,0,2]].forEach(([o,v,l]) => l === 4 ? e.setUint32(o, v, true) : e.setUint16(o, v, true));
    return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type:'application/zip' });
  }
  // WhatsApp QR card as one image, ready to print
  function cardCanvas(){
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), dark = qr.col !== '#111111', fg = dark ? '#FFFFFF' : '#111111';
    x.fillStyle = dark ? qr.col : '#FFFFFF'; x.fillRect(0, 0, W, H);
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    const fit = (t, size, weight, max) => { let s = size; do { x.font = `${weight} ${s}px ${UF}, Arial`; s -= 2; } while (x.measureText(t).width > max && s > 20); };
    const title = $('qr-title').value.trim() || 'Scan to chat'; fit(title, 84, 800, W - 140); x.fillText(title, W/2, 150);
    const Q = 780, qx = (W - Q) / 2, qy = 250;
    x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect ? x.roundRect(qx - 20, qy - 20, Q + 40, Q + 40, 36) : x.rect(qx - 20, qy - 20, Q + 40, Q + 40); x.fill();
    x.drawImage($('qr-canvas'), qx, qy, Q, Q);
    x.fillStyle = fg; fit('WhatsApp ' + $('qr-card-n').textContent, 52, 700, W - 140); x.fillText('WhatsApp ' + $('qr-card-n').textContent, W/2, qy + Q + 110);
    const biz = $('qr-biz').value.trim(); if (biz){ x.globalAlpha = .75; fit(biz, 44, 600, W - 140); x.fillText(biz, W/2, qy + Q + 185); x.globalAlpha = 1; }
    return c;
  }
  async function download(kind){
    if (kind === 'Card' || kind === 'QR code PNG'){
      if (!waNumber()){ toast('Enter your WhatsApp number first'); $('qr-num').focus(); return; }
      drawQR();
      const name = slug($('qr-biz').value || 'whatsapp');
      saveBlob(await canvasBlob(kind === 'Card' ? cardCanvas() : $('qr-canvas')), kind === 'Card' ? `${name}-whatsapp-card.png` : `${name}-whatsapp-qr.png`);
      used('whatsapp-qr'); toast('Saved to your downloads');
    } else if (kind === 'Invoice PDF'){
      if (!validateInv(true)){ toast('Add the customer’s name first'); $('i-cname').focus(); return; }
      renderPaper(); printOnly($('paper').cloneNode(true), 'Invoice ' + ($('i-cname').value.trim() || ''));
      used('invoice'); toast('Choose “Save as PDF” in the print window');
    } else if (kind === 'Receipt PDF'){
      if (!rc.from.trim()){ $('r-from-err').textContent = 'Add who paid you.'; $('r-from').setAttribute('aria-invalid','true'); $('rc-tool').dataset.tab = 'edit'; $('r-from').focus(); return; }
      renderReceipt(); printOnly($('rpaper').cloneNode(true), 'Receipt ' + rc.from.trim());
      used('receipt'); toast('Choose “Save as PDF” in the print window');
    } else if (kind === 'Signed PDF'){
      if (!sg.items.some(i => i.type === 'sig')){ toast('Add your signature to the page first'); return; }
      const keep = sg.sel; sg.sel = null; docEl.style.width = '620px'; renderDoc();
      const copy = docEl.cloneNode(true); copy.removeAttribute('id');
      docEl.style.width = ''; sg.sel = keep; renderDoc();
      printOnly(copy, 'Signed document');
      used('sign'); toast('Choose “Save as PDF” in the print window');
    } else if (kind === 'Branding kit ZIP'){
      const list = SPECS.filter(s => bk.on.has(s.p)); if (!list.length){ toast('Pick at least one platform'); return; }
      toast('Making your images…');
      const holder = document.createElement('div');
      holder.innerHTML = list.map(s => `<canvas data-k="${SPECS.indexOf(s)}"></canvas>`).join('');
      drawKit.only = holder.querySelectorAll('canvas'); drawKit.full = true; drawKit(); drawKit.only = null; drawKit.full = false;
      const files = [];
      for (const c of holder.querySelectorAll('canvas')){
        const s = SPECS[+c.dataset.k], blob = await canvasBlob(c);
        files.push({ name: `${slug(s.p)}-${slug(s.name)}-${s.w}x${s.h}.png`, data: new Uint8Array(await blob.arrayBuffer()) });
      }
      saveBlob(makeZip(files), `${slug($('bk-name').value || 'brand')}-branding-kit.zip`);
      used('branding-kit'); toast('Saved to your downloads');
    }
  }
  document.querySelectorAll('[data-dl]').forEach(b => b.addEventListener('click', () => { download(b.dataset.dl).catch(() => toast('That didn’t work. Please try again.')); }));

  /* ================= SHARED LOGO ================= */
  // One logo for every tool, kept on this device only.
  let LOGO = store.get('se-logo', null), logoImg = null;
  const logoListeners = [];
  const logoChanged = () => logoListeners.forEach(f => { try { f(); } catch(e){} });
  function setLogo(url, persist = true){
    LOGO = url; logoImg = null;
    if (url){ const im = new Image(); im.onload = () => { logoImg = im; logoChanged(); }; im.src = url; }
    if (persist){ try { url ? localStorage.setItem('se-logo', JSON.stringify(url)) : localStorage.removeItem('se-logo'); } catch(e){} }
    document.querySelectorAll('[data-logo-thumb]').forEach(t => { t.style.backgroundImage = LOGO ? `url("${LOGO}")` : ''; t.classList.toggle('has', !!LOGO); });
    document.querySelectorAll('[data-logo-rm]').forEach(b => b.hidden = !LOGO);
    logoChanged();
  }
  function readImage(file, max = 2 * 1024 * 1024){
    return new Promise((res, rej) => {
      if (!file) return rej('Choose an image first.');
      if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(file.type)) return rej('Use a PNG, JPG, WebP or SVG image.');
      if (file.size > max) return rej('That image is over 2 MB. Try a smaller one.');
      const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej('Couldn’t read that file. Try another.'); r.readAsDataURL(file);
    });
  }
  // Shrink big photos so they stay light in the browser
  function shrink(url, m = 700){
    return new Promise(res => {
      if (url.startsWith('data:image/svg')) return res(url);
      const im = new Image();
      im.onload = () => { const s = Math.min(1, m / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/png')); };
      im.onerror = () => res(url); im.src = url;
    });
  }
  document.addEventListener('change', async e => {
    const inp = e.target.closest('[data-logo-input]'); if (!inp) return;
    const errEl = inp.closest('.field, .upl-wrap')?.querySelector('[data-logo-err]');
    if (errEl) errEl.textContent = '';
    try { setLogo(await shrink(await readImage(inp.files[0]))); toast('Logo added to all your tools'); }
    catch(m){ if (errEl) errEl.textContent = m; else toast(m); }
    inp.value = '';
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-logo-rm]')){ setLogo(null); toast('Logo removed'); } });
  const drawLogoContain = (x, img, cx, cy, box) => { const s = Math.min(box / img.width, box / img.height); x.drawImage(img, cx - img.width * s / 2, cy - img.height * s / 2, img.width * s, img.height * s); };


  /* ================= CONTENT IDEAS ================= */
  // Platform reasons are general guidance, not statistics.
  const IND = {
    food: { name:'Restaurant or food business', plats:[['Instagram','Food sells with the eyes. Reels of cooking and plating.'],['TikTok','Short behind-the-counter videos travel far locally.'],['WhatsApp Status','Daily menu and specials for people who already know you.']],
      ideas:[['Reel','The 15-second making of your best-selling dish','Show the sizzle, the plating and the first bite.'],['Carousel','Our menu with prices','One dish per slide. Prices on every slide.'],['Status','Today’s special, before 11am','Post early so office workers order lunch.'],['Reel','Ask a customer to rate our {top} out of 10','Real faces build trust faster than ads.'],['Post','Where to find us in {city}','A short clip from the nearest landmark to your door.'],['Reel','What GH₵50 gets you here','Value posts get saved and shared.'],['Story','Poll: jollof or waakye this Friday?','Let followers pick the weekend special.'],['Post','Meet the cook','A face behind the food. Name, years cooking, favourite dish.'],['Reel','Packing a delivery order','Shows care, cleanliness and speed.'],['Carousel','5 dishes under GH₵60 in {city}','Budget lists get shared in group chats.']], top:'jollof' },
    fashion: { name:'Fashion or boutique', plats:[['Instagram','Your shop window. Try-ons, outfit grids and Reels.'],['TikTok','Styling videos and new-arrival unboxings.'],['WhatsApp Status','New stock drops for loyal buyers.']],
      ideas:[['Reel','One dress, three ways to wear it','Styling shows value beyond one outfit.'],['Carousel','New arrivals with prices and sizes','Answer “how much?” and “which size?” before they ask.'],['Reel','Try-on: sizes S to XL on real people','Helps buyers pick the right size.'],['Status','Only 3 left of this one','Honest low-stock alerts move fence-sitters.'],['Post','What our customers wore to weddings in {city}','Repost happy customers with permission.'],['Reel','Packing an order going to {city}','Shows you deliver, and how carefully.'],['Story','Poll: which colour should we restock?','Customers love being asked.'],['Carousel','How to measure yourself at home','Fewer wrong sizes, fewer returns.'],['Reel','Outfit under GH₵300','Budget looks get saved.'],['Post','Behind the scenes: choosing new stock','People buy from people.']], top:'outfit' },
    beauty: { name:'Salon, beauty or barber', plats:[['Instagram','Before and after photos are your portfolio.'],['TikTok','Transformation videos get watched to the end.'],['Google Business Profile','People search “salon near me”. Reviews matter here.']],
      ideas:[['Reel','Before and after: a full transformation','Start with the before. Hold the after for 2 seconds.'],['Carousel','Our price list','Every service, every price, one swipe.'],['Status','Free slots today','Fill gaps in your diary the same day.'],['Reel','How long does this style last?','Answer the question every client asks.'],['Post','Client of the week from {city}','Tag them with permission.'],['Reel','A day at the salon in 20 seconds','Shows the vibe and cleanliness.'],['Story','Quiz: which style suits your face shape?','Fun and useful.'],['Carousel','How to keep your hair fresh for 2 weeks','Aftercare tips build trust.'],['Post','Meet our stylist','Name, speciality, best look.'],['Reel','Booking takes 30 seconds. Here’s how','Removes the friction.']], top:'style' },
    perfume: { name:'Perfume or cosmetics', plats:[['Instagram','Product shots and Reels that describe the scent.'],['TikTok','Scent reviews and “smell like money” trends.'],['WhatsApp Status','Restocks and offers for past buyers.']],
      ideas:[['Reel','Describing this scent in 3 words','You can’t smell a video, so paint the picture.'],['Carousel','Our best sellers with prices','Price and size on every slide.'],['Reel','Original or fake? How to tell','Builds trust in your stock.'],['Status','Back in stock today','Past buyers act fast.'],['Post','Perfumes that last all day in {city} heat','Local and practical.'],['Reel','Gift box packing','Great before Valentine’s, Mother’s Day and Christmas.'],['Story','Poll: sweet or woody?','Then recommend a bottle to each side.'],['Carousel','Which perfume for which occasion','Office, church, date night, wedding.'],['Reel','Customer reaction to first spray','Real reactions sell.'],['Post','Delivery areas and fees in {city}','Remove the delivery question.']], top:'scent' },
    property: { name:'Real estate or rentals', plats:[['Instagram','Property tours in Reels.'],['Facebook','Older buyers and diaspora search here. Groups help.'],['YouTube','Longer walk-throughs for serious buyers.']],
      ideas:[['Reel','60-second tour of a 2-bedroom in {city}','Start at the gate, end at the view.'],['Carousel','What GH₵3,000 a month rents in {city}','Price-led posts get saved.'],['Post','Documents to check before you pay rent','Helpful and builds trust.'],['Reel','Day vs night: the street outside','Safety matters to renters.'],['Carousel','5 questions to ask a landlord','Position yourself as the honest one.'],['Status','Just listed','Speed wins listings.'],['Reel','Diaspora buyer? How we do video viewings','Reach Ghanaians abroad.'],['Post','Neighbourhood guide: {city}','Schools, markets, transport.'],['Story','Poll: house or apartment?','Learn what your audience wants.'],['Reel','Handing over keys to a happy tenant','With permission.']], top:'listing' },
    construction: { name:'Construction or building', plats:[['Facebook','Homeowners and diaspora clients look here.'],['Instagram','Progress Reels show quality.'],['YouTube','Full project stories for big-ticket buyers.']],
      ideas:[['Reel','Foundation to roof in 30 seconds','Time-lapse of one project.'],['Carousel','How much does a 3-bedroom cost to build in {city}?','Give honest ranges, not exact quotes.'],['Post','Site safety check, every morning','Shows you’re serious.'],['Reel','Building for a client abroad: weekly video updates','Diaspora clients worry most about trust.'],['Carousel','5 mistakes that delay a build','Expert advice.'],['Status','Today on site','Daily proof of progress.'],['Reel','Materials we use and why','Educate and justify price.'],['Post','Meet the site engineer','Faces build trust.'],['Reel','Before and after: an old house renovated','Transformations get shared.'],['Story','Ask us anything about building in {city}','Collect real questions.']], top:'project' },
    events: { name:'Events, weddings or decor', plats:[['Instagram','Event setups are made for Reels.'],['TikTok','Reveal videos get big reach.'],['Pinterest','Couples plan here. Pins last for months.']],
      ideas:[['Reel','Empty hall to full setup in 20 seconds','The reveal is the hook.'],['Carousel','Packages and prices','Starting prices save you dozens of DMs.'],['Reel','A wedding in {city}: the highlights','With the couple’s permission.'],['Post','What to book first when planning a wedding','A simple checklist.'],['Status','Dates still free in December','Urgency without pressure.'],['Reel','Colour theme ideas for this season','Saves and shares.'],['Story','Poll: gold or silver?','Engagement and research.'],['Carousel','Budget breakdown for a 150-guest event','Honest numbers win trust.'],['Reel','Setting up at 5am: behind the scenes','Shows hard work.'],['Post','Client review of the month','Social proof.']], top:'setup' },
    education: { name:'Classes, training or tutoring', plats:[['TikTok','Quick lessons build an audience fast.'],['YouTube','Longer lessons that rank on search.'],['Facebook','Parents and adult learners, plus groups.']],
      ideas:[['Reel','One lesson in 45 seconds','Give real value. They’ll want more.'],['Carousel','Course outline and fees','Answer the main questions up front.'],['Post','Student results with permission','Proof beats promises.'],['Reel','Common mistake beginners make','Teach, then invite.'],['Status','Next class starts Monday','Clear dates, clear action.'],['Reel','A day in our class','Show the room and the vibe.'],['Story','Quiz: test yourself','Interactive and fun.'],['Carousel','Free resources to start today','Generosity builds trust.'],['Post','Meet the tutor','Background and why they teach.'],['Reel','What students ask most in {city}','Local relevance.']], top:'class' },
    fitness: { name:'Gym or fitness', plats:[['Instagram','Workouts and transformations.'],['TikTok','Quick routines and challenges.'],['WhatsApp Status','Class times and reminders.']],
      ideas:[['Reel','A 10-minute workout you can do at home','Value first.'],['Carousel','Membership prices','Clear plans, clear prices.'],['Reel','Member transformation, with permission','Proof.'],['Status','Classes today','Daily schedule.'],['Post','Best time to train in {city} heat','Local and useful.'],['Reel','Gym tour in 20 seconds','Show the equipment.'],['Story','Challenge: 50 squats today','Community.'],['Carousel','Beginner’s first week plan','Lowers the fear of starting.'],['Post','Meet the coach','Who will train them.'],['Reel','What to bring on your first day','Removes barriers.']], top:'workout' },
    other: { name:'Something else', plats:[['Instagram','Visual proof of your work.'],['Facebook','Wide reach across ages.'],['WhatsApp Status','Reach people who already know you.']],
      ideas:[['Reel','What we do, in 20 seconds','Simple intro for new followers.'],['Carousel','Our prices','Answer the first question everyone asks.'],['Post','Customer review of the week','Social proof.'],['Reel','Behind the scenes','People buy from people.'],['Status','Offer of the week','Give a reason to act now.'],['Post','Where to find us in {city}','Directions and landmarks.'],['Story','Poll: what should we add next?','Ask your customers.'],['Carousel','Answers to the 5 questions we get most','Saves you time in DMs.'],['Post','Meet the team','Faces build trust.'],['Reel','How to order in 3 steps','Make buying easy.']], top:'service' }
  };
  const EXTRA = [['Post','Holiday hours and offers','Plan ahead for public holidays.'],['Reel','Answering a real customer question','Turn DMs into content.'],['Carousel','Myths about what we do','Clear up confusion.'],['Status','Thank you, {city}','Gratitude posts get warm replies.'],['Reel','Our story in 30 seconds','Why you started.'],['Post','Before you buy: a quick checklist','Helpful, and it filters serious buyers.'],['Story','Question box: ask us anything','Collect ideas for next week.'],['Reel','Unboxing a new delivery','New stock is news.'],['Post','Partner shout-out in {city}','Cross-promote with a nearby business.'],['Carousel','Price vs value: what you really pay for','Justify your price.'],['Reel','A day in the life of the owner','Build a personal brand.'],['Post','Customer of the month','Reward loyalty publicly.'],['Status','Last call for this week’s offer','Gentle urgency.'],['Reel','How we keep quality high','Show your process.'],['Post','Our guarantee, in plain words','Reduce risk for buyers.'],['Carousel','Gift ideas from our range','Great before holidays.'],['Reel','Funny moment at work','Personality makes you memorable.'],['Post','Job done: before and after','Results speak.'],['Story','Behind-the-scenes Q&A','Quick and casual.'],['Reel','Reacting to a customer review','Shows you listen.']];
  const GOALS = [['enquiries','More enquiries'],['sales','More sales'],['known','Get known'],['repeat','Repeat customers']];
  const CTA = { enquiries:'End with: “Send us a message to ask”.', sales:'End with the price and: “Order on WhatsApp”.', known:'Ask people to share it with a friend.', repeat:'Mention a returning-customer offer.' };
  const FREQ = [['3','3 a week'],['5','5 a week'],['7','Every day']];
  const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const PLAN = { 3:[0,2,4], 5:[0,1,3,4,5], 7:[0,1,2,3,4,5,6] };
  let ci = { ind:'perfume', city:'Accra', goal:'sales', freq:'5', unlocked:store.get('se-ci-unlocked', false) };

  $('ci-ind').innerHTML = Object.entries(IND).map(([k,v]) => `<option value="${k}" ${k===ci.ind?'selected':''}>${esc(v.name)}</option>`).join('');
  seg($('ci-goal'), GOALS, ci.goal, v => { ci.goal = v; renderCI(); });
  seg($('ci-freq'), FREQ, ci.freq, v => { ci.freq = v; renderCI(); });
  $('ci-ind').addEventListener('change', e => { ci.ind = e.target.value; renderCI(); });
  $('ci-form').addEventListener('submit', e => {
    e.preventDefault();
    const c = $('ci-city').value.trim();
    if (c.length < 2){ $('ci-city-err').textContent = 'Enter your town or city.'; $('ci-city').setAttribute('aria-invalid','true'); $('ci-city').focus(); return; }
    $('ci-city-err').textContent = ''; $('ci-city').removeAttribute('aria-invalid');
    ci.city = c; renderCI();
    if (innerWidth < 980) $('ci-out').scrollIntoView({behavior:'smooth', block:'start'});
  });
  $('ci-city').addEventListener('input', () => { $('ci-city-err').textContent = ''; $('ci-city').removeAttribute('aria-invalid'); });

  function allIdeas(){
    const d = IND[ci.ind];
    return [...d.ideas, ...EXTRA].slice(0, 30).map(([f,t,p]) => [f, t.replaceAll('{city}', ci.city).replaceAll('{top}', d.top), p.replaceAll('{city}', ci.city)]);
  }
  function ideaHtml(list, start){
    return list.map((x,i) => `<div class="idea"><span class="n">${String(start+i+1).padStart(2,'0')}</span><div><b>${esc(x[1])}</b><p>${esc(x[2])} <em>${esc(CTA[ci.goal])}</em></p></div><span class="fmt">${esc(x[0])}</span></div>`).join('');
  }
  function renderCI(){
    const d = IND[ci.ind], ideas = allIdeas(), days = PLAN[ci.freq];
    const week = DAYS.map((dn,i) => { const k = days.indexOf(i); return `<div class="${k>-1?'on':''}"><small>${dn}</small><span>${k>-1 ? esc(ideas[k][0]) : 'Rest'}</span></div>`; }).join('');
    $('ci-out').innerHTML = `
      <div class="res-h"><h2>${esc(d.name)} in ${esc(ci.city)}</h2><small>Goal: ${esc(GOALS.find(g=>g[0]===ci.goal)[1])}</small></div>
      <div><p class="sec-t" style="margin-bottom:10px">Where to post</p><div class="plats">${d.plats.map((p,i)=>`<div class="plat"><span class="rk ${i?'':'top'}">${i?'Also good':'Start here'}</span><b>${esc(p[0])}</b><span>${esc(p[1])}</span></div>`).join('')}</div></div>
      <div><p class="sec-t" style="margin-bottom:10px">Your week at ${esc(FREQ.find(f=>f[0]===ci.freq)[1])}</p><div class="week">${week}</div></div>
      <div><p class="sec-t" style="margin-bottom:10px">Post ideas</p><div class="ideas">${ideaHtml(ideas.slice(0,5),0)}</div></div>
      ${ci.unlocked
        ? `<div class="ideas">${ideaHtml(ideas.slice(5),5)}</div><p class="note">All 30 ideas unlocked on this device. We’ll send your 30-day plan to your WhatsApp.</p>`
        : `<div class="locked"><div class="ideas" aria-hidden="true">${ideaHtml(ideas.slice(5,9),5)}</div>
            <div class="gate"><form id="ci-gate" novalidate>
              <h3>Get all 30 ideas as a 30-day plan</h3>
              <p>We'll send the plan to your WhatsApp as a PDF. No spam, one message.</p>
              <div class="field"><label for="ci-name">Your name</label><input class="in" id="ci-name" autocomplete="name" maxlength="80" aria-describedby="ci-name-err"><span class="err" id="ci-name-err" aria-live="polite"></span></div>
              <div class="field"><label for="ci-phone">WhatsApp number</label><input class="in" id="ci-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="024 123 4567" maxlength="16" aria-describedby="ci-phone-err"><span class="err" id="ci-phone-err" aria-live="polite"></span></div>
              <label style="display:flex;gap:10px;align-items:flex-start;font-size:13px;color:var(--soft)"><input type="checkbox" id="ci-ok" style="width:18px;height:18px;accent-color:#E4572E;margin-top:1px"> Steward Eye can send me this plan and occasional tips on WhatsApp. I can reply STOP any time.</label>
              <span class="err" id="ci-ok-err" aria-live="polite"></span>
              <div class="hp" aria-hidden="true"><label>Leave this empty<input id="ci-website" tabindex="-1" autocomplete="off"></label></div><button class="btn or" type="submit">Send me the plan</button>
            </form></div></div>`}
    `;
    const g = $('ci-gate'); if (g) g.addEventListener('submit', gate);
  }
  const ghPhone = v => { let d = v.replace(/[\s\-().]/g,''); if (d.startsWith('+233')) d = '0' + d.slice(4); else if (d.startsWith('233') && d.length === 12) d = '0' + d.slice(3); return /^0[235]\d{8}$/.test(d) ? d : null; };
  function gate(e){
    e.preventDefault();
    const nm = $('ci-name').value.trim(), p = ghPhone($('ci-phone').value), ok = $('ci-ok').checked;
    const nmErr = nm.length < 2 ? 'Enter your name.' : !/^[\p{L}\p{M}' .-]+$/u.test(nm) ? 'Use letters only in your name.' : '';
    $('ci-name-err').textContent = nmErr; $('ci-name').setAttribute('aria-invalid', !!nmErr);
    $('ci-phone-err').textContent = p ? '' : 'Enter a Ghana number with 10 digits, like 024 123 4567.';
    $('ci-phone').setAttribute('aria-invalid', !p);
    $('ci-ok-err').textContent = ok ? '' : 'Tick the box so we can send it to you.';
    if (nmErr){ $('ci-name').focus(); return; }
    if (!p){ $('ci-phone').focus(); return; }
    if (!ok) return;
    const btn = e.target.querySelector('[type=submit]'); btn.disabled = true;
    SE.post('/api/leads', { name:nm, phone:p, consent:true, tool:'content-ideas', website:$('ci-website').value, startedAt:SE.formStart,
      details:{ industry:IND[ci.ind].name, city:ci.city, goal:GOALS.find(g => g[0] === ci.goal)[1], posts:FREQ.find(f => f[0] === ci.freq)[1] } }).then(r => {
      btn.disabled = false;
      if (!r.ok){ $('ci-ok-err').textContent = r.error || 'Something went wrong. Please try again.'; return; }
      ci.unlocked = true; store.set('se-ci-unlocked', true); used('content-ideas');
      renderCI(); toast('Unlocked. We’ll send your plan to ' + p.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3'));
    });
  }
  renderCI();

  /* ================= WHATSAPP QR ================= */
  const QCOL = [['#111111','Black'],['#E4572E','Orange'],['#1F7A4D','Green'],['#1E3A8A','Navy'],['#7A1F5C','Plum']];
  const PRESETS = ['Hi, I’d like to order.','Please send your price list.','I want to book an appointment.','Is this still available?'];
  let qr = { col:'#111111', logo:'wa' };
  $('qr-col').innerHTML = QCOL.map(c => `<button type="button" class="sw" style="background:${c[0]}" data-c="${c[0]}" aria-label="${c[1]}" aria-pressed="${c[0]===qr.col}"></button>`).join('');
  $('qr-col').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; qr.col = b.dataset.c; $('qr-col').querySelectorAll('.sw').forEach(x => x.setAttribute('aria-pressed', x === b)); drawQR(); });
  seg($('qr-logo'), [['wa','WhatsApp icon'],['logo','Your logo'],['init','Initials'],['none','Plain']], qr.logo, v => { qr.logo = v; drawQR(); });
  $('qr-presets').innerHTML = PRESETS.map(p => `<button type="button">${esc(p)}</button>`).join('');
  $('qr-presets').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('qr-msg').value = b.textContent; drawQR(); });
  ['qr-num','qr-msg','qr-title','qr-biz','qr-cc'].forEach(id => $(id).addEventListener('input', drawQR));

  function waNumber(){
    const cc = $('qr-cc').value; let d = $('qr-num').value.replace(/\D/g,'');
    if (d.startsWith(cc) && d.length > cc.length + 6) d = d.slice(cc.length);
    if (d.startsWith('0')) d = d.slice(1);
    const okLen = cc === '233' ? d.length === 9 && /^[235]/.test(d) : d.length >= 7 && d.length <= 12;
    return okLen ? cc + d : null;
  }
  function drawQR(){
    const num = waNumber(), msg = $('qr-msg').value.trim();
    $('qr-num-err').textContent = num ? '' : ($('qr-cc').value === '233' ? 'Enter a Ghana number with 10 digits, like 024 123 4567.' : 'Check the number.');
    $('qr-num').setAttribute('aria-invalid', !num);
    const link = num ? `https://wa.me/${num}${msg ? '?text=' + encodeURIComponent(msg) : ''}` : '';
    $('qr-link').textContent = link || 'Enter a valid number to get your link';
    $('qr-test').href = link || '#';
    $('qr-copy').disabled = !link;
    $('qr-card-t').textContent = $('qr-title').value || 'Scan to chat';
    $('qr-card-b').textContent = $('qr-biz').value;
    $('qr-card-n').textContent = num ? '+' + num.slice(0, num.length - 9) + ' ' + num.slice(-9).replace(/(\d{2})(\d{3})(\d{4})/, '$1 $2 $3') : 'WhatsApp';
    const card = $('qr-card'); const dark = qr.col !== '#111111';
    card.style.background = dark ? qr.col : '#FFFFFF'; card.style.color = dark ? '#FFFFFF' : '#111111';
    const c = $('qr-canvas'), x = c.getContext('2d'), S = c.width;
    x.fillStyle = '#fff'; x.fillRect(0,0,S,S);
    if (!link) return;
    if (typeof qrcode === 'undefined'){ x.fillStyle = '#111'; x.font = `600 34px ${UF}, Arial`; x.textAlign = 'center'; x.fillText('QR library didn’t load', S/2, S/2); return; }
    const q = qrcode(0, 'H'); q.addData(link); q.make();
    const n = q.getModuleCount(), quiet = 3, cell = S / (n + quiet*2);
    x.fillStyle = qr.col === '#E4572E' ? '#B23D18' : qr.col;
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r,k)){
      const px = (k + quiet) * cell, py = (r + quiet) * cell;
      x.beginPath(); x.roundRect ? x.roundRect(px+cell*.06, py+cell*.06, cell*.88, cell*.88, cell*.28) : x.rect(px, py, cell, cell); x.fill();
    }
    if (qr.logo !== 'none'){
      const L = S * .22, lx = (S-L)/2;
      x.fillStyle = '#fff'; x.beginPath(); x.roundRect ? x.roundRect(lx-12, lx-12, L+24, L+24, 26) : x.rect(lx-12, lx-12, L+24, L+24); x.fill();
      if (qr.logo === 'logo' && logoImg){ drawLogoContain(x, logoImg, S/2, S/2, L); return; }
      x.fillStyle = qr.logo === 'wa' ? '#25D366' : (qr.col === '#111111' ? '#E4572E' : qr.col);
      x.beginPath(); x.roundRect ? x.roundRect(lx, lx, L, L, 22) : x.rect(lx, lx, L, L); x.fill();
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
      if (qr.logo === 'wa'){
        x.save(); x.translate(S/2, S/2); x.lineWidth = L*.07; x.strokeStyle = '#fff';
        x.beginPath(); x.arc(0, 0, L*.3, Math.PI*.7, Math.PI*2.55); x.stroke();
        x.beginPath(); x.moveTo(-L*.2, L*.23); x.lineTo(-L*.3, L*.33); x.lineTo(-L*.14, L*.29); x.closePath(); x.fill(); x.restore();
      } else {
        const ini = ($('qr-biz').value || 'SE').split(/\s+/).map(w => w[0]).join('').slice(0,2).toUpperCase();
        x.font = `800 ${Math.round(L*.42)}px ${UF}, Arial`; x.fillText(ini, S/2, S/2 + 4);
      }
    }
  }
  $('qr-copy').addEventListener('click', () => {
    const t = $('qr-link').textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Link copied'), () => { const r = document.createRange(); r.selectNodeContents($('qr-link')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); toast('Press Ctrl+C or Copy to copy the link'); });
  });
  document.fonts && document.fonts.ready.then(drawQR); drawQR();

  /* ================= INVOICE ================= */
  const ICOL = ['#E4572E','#111111','#1F7A4D','#1E3A8A','#7A1F5C'];
  const today = new Date(), iso = d => d.toISOString().slice(0,10);
  const EXAMPLE = { biz:"Ama's Perfumes", bphone:'024 123 4567', baddr:'Spintex Road, Accra', col:'#E4572E', cname:'Kwesi Boateng', cphone:'020 987 6543', date:iso(today), due:iso(new Date(today.getTime()+7*864e5)),
    items:[['Oud Royale 50ml',2,450],['Gift box and wrapping',1,40],['Delivery within Accra',1,30]], disc:5, dtype:'pct', taxes:[], momo:'024 123 4567', momoname:'Ama Mensah', bank:'', notes:'Thank you for shopping with us. Delivery within 24 hours of payment.' };
  const saved = store.get('se-inv-business', null);
  let inv = JSON.parse(JSON.stringify(EXAMPLE));
  if (saved) Object.assign(inv, saved);
  let invNo = store.get('se-inv-next', 1);
  const fmt = n => 'GH₵ ' + (Math.round(n*100)/100).toLocaleString('en-GH', {minimumFractionDigits:2, maximumFractionDigits:2});
  const fdate = s => { if (!s) return ''; const d = new Date(s + 'T00:00:00Z'); return d.toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric', timeZone:'UTC'}); };

  function fillForm(){
    document.querySelectorAll('#inv-form [data-k]').forEach(el => el.value = inv[el.dataset.k] ?? '');
    $('i-col').innerHTML = ICOL.map(c => `<button type="button" class="sw" style="background:${c}" data-c="${c}" aria-label="Colour ${c}" aria-pressed="${c===inv.col}"></button>`).join('');
    renderItems(); renderTaxes();
  }
  seg($('i-dtype'), [['pct','Percent'],['amt','Amount']], inv.dtype, v => { inv.dtype = v; renderPaper(); });
  $('i-col').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; inv.col = b.dataset.c; $('i-col').querySelectorAll('.sw').forEach(x => x.setAttribute('aria-pressed', x === b)); renderPaper(); });
  $('inv-form').addEventListener('input', e => { const k = e.target.dataset.k; if (k){ inv[k] = e.target.value; validateInv(false); renderPaper(); } });

  function renderItems(){
    $('i-items').innerHTML = inv.items.map((it,i) => `<div class="it">
      <input class="in" aria-label="Item ${i+1} description" data-i="${i}" data-f="0" value="${esc(it[0])}" placeholder="What you sold">
      <input class="in" aria-label="Item ${i+1} quantity" data-i="${i}" data-f="1" type="number" min="0" step="1" inputmode="numeric" value="${esc(it[1])}">
      <input class="in" aria-label="Item ${i+1} price" data-i="${i}" data-f="2" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(it[2])}">
      <button type="button" class="x" data-del="${i}" aria-label="Remove item ${i+1}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button></div>`).join('');
  }
  function renderTaxes(){
    $('i-taxes').innerHTML = inv.taxes.length ? inv.taxes.map((t,i) => `<div class="tax">
      <input class="in" aria-label="Tax ${i+1} name" data-t="${i}" data-f="0" value="${esc(t[0])}" placeholder="E.g. VAT">
      <input class="in" aria-label="Tax ${i+1} rate in percent" data-t="${i}" data-f="1" type="number" min="0" max="100" step="0.01" inputmode="decimal" value="${esc(t[1])}" placeholder="%">
      <button type="button" class="x" data-tdel="${i}" aria-label="Remove tax ${i+1}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button></div>`).join('') : '<span class="note">No taxes added.</span>';
  }
  $('i-items').addEventListener('input', e => { const el = e.target; if (el.dataset.i === undefined) return; const v = el.dataset.f === '0' ? el.value : Math.max(0, parseFloat(el.value) || 0); inv.items[+el.dataset.i][+el.dataset.f] = v; renderPaper(); });
  $('i-items').addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (!b) return; inv.items.splice(+b.dataset.del, 1); if (!inv.items.length) inv.items.push(['',1,0]); renderItems(); renderPaper(); });
  $('i-add').addEventListener('click', () => { inv.items.push(['',1,0]); renderItems(); renderPaper(); $('i-items').querySelector(`[data-i="${inv.items.length-1}"][data-f="0"]`).focus(); });
  $('i-taxes').addEventListener('input', e => { const el = e.target; if (el.dataset.t === undefined) return; inv.taxes[+el.dataset.t][+el.dataset.f] = el.dataset.f === '0' ? el.value : Math.min(100, Math.max(0, parseFloat(el.value) || 0)); renderPaper(); });
  $('i-taxes').addEventListener('click', e => { const b = e.target.closest('[data-tdel]'); if (!b) return; inv.taxes.splice(+b.dataset.tdel, 1); renderTaxes(); renderPaper(); });
  $('i-addtax').addEventListener('click', () => { inv.taxes.push(['',0]); renderTaxes(); renderPaper(); $('i-taxes').querySelector(`[data-t="${inv.taxes.length-1}"][data-f="0"]`).focus(); });
  $('inv-clear').addEventListener('click', () => {
    inv = { biz:inv.biz, bphone:inv.bphone, baddr:inv.baddr, col:inv.col, momo:inv.momo, momoname:inv.momoname, bank:inv.bank, cname:'', cphone:'', date:iso(today), due:iso(new Date(today.getTime()+7*864e5)), items:[['',1,0]], disc:'', dtype:'pct', taxes:[], notes:'' };
    if (!saved) Object.assign(inv, { biz:'', bphone:'', baddr:'', momo:'', momoname:'', bank:'' });
    fillForm(); renderPaper(); toast('Form cleared');
  });

  function totals(){
    const sub = inv.items.reduce((a,it) => a + (+it[1]||0) * (+it[2]||0), 0);
    const dv = parseFloat(inv.disc) || 0;
    const disc = Math.min(sub, inv.dtype === 'pct' ? sub * Math.min(dv,100) / 100 : dv);
    const base = sub - disc;
    const taxes = inv.taxes.filter(t => t[0] || t[1]).map(t => [t[0] || 'Tax', +t[1] || 0, base * (+t[1]||0) / 100]);
    return { sub, disc, base, taxes, total: base + taxes.reduce((a,t) => a + t[2], 0) };
  }
  function validateInv(show){
    let ok = true;
    const momoOk = !inv.momo || ghPhone(inv.momo);
    $('i-momo-err').textContent = momoOk ? '' : 'Enter a 10-digit MoMo number, like 024 123 4567.';
    $('i-momo').setAttribute('aria-invalid', !momoOk); ok = ok && momoOk;
    if (show){
      const n = !!inv.cname.trim();
      $('i-cname-err').textContent = n ? '' : 'Add the customer’s name.';
      $('i-cname').setAttribute('aria-invalid', !n); ok = ok && n;
    }
    return ok;
  }
  function renderPaper(){
    const t = totals(), no = 'INV-' + String(invNo).padStart(4,'0');
    const ini = (inv.biz || 'Your business').split(/\s+/).map(w => w[0]).join('').slice(0,2).toUpperCase();
    $('paper').style.setProperty('--brandc', inv.col);
    $('paper').innerHTML = `
      <div class="pp-top">
        <div style="display:flex;gap:12px;align-items:center">${LOGO ? `<span class="pp-logo img"><img src="${LOGO}" alt=""></span>` : `<span class="pp-logo">${esc(ini)}</span>`}<div class="pp-biz"><b>${esc(inv.biz || 'Your business name')}</b><span>${esc(inv.baddr)}</span><span>${esc(inv.bphone)}</span></div></div>
        <div class="pp-title"><b>Invoice</b><span>${no}</span></div>
      </div>
      <div class="pp-meta">
        <div><small>Bill to</small><b>${esc(inv.cname || 'Customer name')}</b><div style="color:var(--ink2)">${esc(inv.cphone)}</div></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><small>Date</small>${esc(fdate(inv.date))}</div><div><small>Due</small>${esc(fdate(inv.due))}</div></div>
      </div>
      <table class="pp-table"><thead><tr><th>Item</th><th class="r">Qty</th><th class="r">Price</th><th class="r">Amount</th></tr></thead><tbody>
        ${inv.items.map(it => `<tr><td>${esc(it[0] || 'Item')}</td><td class="r">${+it[1]||0}</td><td class="r">${fmt(+it[2]||0)}</td><td class="r">${fmt((+it[1]||0)*(+it[2]||0))}</td></tr>`).join('')}
      </tbody></table>
      <div class="pp-sum">
        <div><span>Subtotal</span><span>${fmt(t.sub)}</span></div>
        ${t.disc ? `<div><span>Discount${inv.dtype==='pct' ? ' (' + (parseFloat(inv.disc)||0) + '%)' : ''}</span><span>− ${fmt(t.disc)}</span></div>` : ''}
        ${t.taxes.map(x => `<div><span>${esc(x[0])} (${x[1]}%)</span><span>${fmt(x[2])}</span></div>`).join('')}
        <div class="tot"><span>Total due</span><span>${fmt(t.total)}</span></div>
      </div>
      <div class="pp-pay">
        ${inv.momo ? `<div><small>Pay by MoMo</small><b>${esc(inv.momo)}</b><div style="color:var(--ink2)">${esc(inv.momoname)}</div><div style="color:var(--ink2)">Reference: ${no}</div></div>` : ''}
        ${inv.bank ? `<div><small>Bank transfer</small>${esc(inv.bank)}</div>` : ''}
        ${inv.notes ? `<div style="grid-column:1/-1"><small>Note</small>${esc(inv.notes)}</div>` : ''}
      </div>
      <div class="pp-foot"><span>${esc(inv.biz || '')}</span><span>Made with Steward Eye's free invoice tool</span></div>`;
    $('i-total').textContent = fmt(t.total);
    const lines = inv.items.filter(i => i[0]).map(i => `• ${i[0]} x${i[1]}: ${fmt((+i[1]||0)*(+i[2]||0))}`).join('\n');
    const msg = `Invoice ${no} from ${inv.biz}\n${lines}\nTotal due: ${fmt(t.total)}${inv.due ? '\nDue: ' + fdate(inv.due) : ''}${inv.momo ? `\nPay by MoMo: ${inv.momo} (${inv.momoname}), reference ${no}` : ''}`;
    const to = ghPhone(inv.cphone || '');
    $('i-wa').href = `https://wa.me/${to ? '233' + to.slice(1) : ''}?text=${encodeURIComponent(msg)}`;
  }
  $('i-save').addEventListener('click', () => {
    if (!validateInv(false)){ $('i-momo').focus(); return; }
    const keep = { biz:inv.biz, bphone:inv.bphone, baddr:inv.baddr, col:inv.col, momo:inv.momo, momoname:inv.momoname, bank:inv.bank };
    toast(store.set('se-inv-business', keep) ? 'Saved on this device. Next time your details fill in.' : 'Couldn’t save on this browser.');
  });
  $('i-wa').addEventListener('click', e => { if (!validateInv(true)){ e.preventDefault(); toast('Add the customer’s name first'); $('i-cname').focus(); } });
  document.querySelectorAll('.mob-tabs button').forEach(b => b.addEventListener('click', () => { $('inv-tool').dataset.tab = b.dataset.tab; document.querySelectorAll('.mob-tabs button').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  fillForm(); renderPaper();


  /* ================= RECEIPT ================= */
  const METHODS = [['momo','MoMo'],['cash','Cash'],['bank','Bank transfer'],['card','Card']];
  const nowLocal = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0,16); };
  let rc = { from:'Kwesi Boateng', when:nowLocal(), method:'momo', tx:'MP261115.1432.C04811', items:[['Oud Royale 50ml',1,450],['Delivery within Accra',1,30]], paid:'', notes:'Thank you. Exchanges within 7 days with this receipt.', style:'a4' };
  let rcNo = store.get('se-rc-next', 1);
  const ONES = ['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
  const TENS = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  function w3(n){ let s = ''; if (n >= 100){ s += ONES[Math.floor(n/100)] + ' hundred'; n %= 100; if (n) s += ' and '; } if (n >= 20){ s += TENS[Math.floor(n/10)]; if (n % 10) s += '-' + ONES[n % 10]; } else if (n) s += ONES[n]; return s; }
  function words(x){
    const ced = Math.floor(x + 1e-9), pes = Math.round((x - ced) * 100); let n = ced; const parts = [];
    for (const [u,l] of [[1e9,'billion'],[1e6,'million'],[1e3,'thousand']]) if (n >= u){ parts.push(w3(Math.floor(n/u)) + ' ' + l); n %= u; }
    if (n) parts.push(w3(n));
    let s = (parts.join(' ') || 'zero') + ' Ghana cedi' + (ced === 1 ? '' : 's');
    if (pes) s += ' and ' + w3(pes) + ' pesewa' + (pes === 1 ? '' : 's');
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function fillReceipt(){
    document.querySelectorAll('#rc-form [data-r]').forEach(el => el.value = rc[el.dataset.r] ?? '');
    document.querySelectorAll('#rc-form [data-b]').forEach(el => el.value = inv[el.dataset.b] ?? '');
    $('r-items').innerHTML = rc.items.map((it,i) => `<div class="it">
      <input class="in" aria-label="Item ${i+1} description" data-ri="${i}" data-f="0" value="${esc(it[0])}" placeholder="What they paid for">
      <input class="in" aria-label="Item ${i+1} quantity" data-ri="${i}" data-f="1" type="number" min="0" step="1" inputmode="numeric" value="${esc(it[1])}">
      <input class="in" aria-label="Item ${i+1} price" data-ri="${i}" data-f="2" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(it[2])}">
      <button type="button" class="x" data-rdel="${i}" aria-label="Remove item ${i+1}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button></div>`).join('');
    $('r-tx-f').hidden = rc.method === 'cash';
  }
  seg($('r-method'), METHODS, rc.method, v => { rc.method = v; $('r-tx-f').hidden = v === 'cash'; renderReceipt(); });
  seg($('r-style'), [['a4','Full page'],['slip','Till slip']], rc.style, v => { rc.style = v; renderReceipt(); });
  $('rc-form').addEventListener('input', e => {
    const el = e.target;
    if (el.dataset.r){ rc[el.dataset.r] = el.value; if (el.dataset.r === 'from' && el.value.trim()){ $('r-from-err').textContent = ''; el.removeAttribute('aria-invalid'); } }
    else if (el.dataset.b){ inv[el.dataset.b] = el.value; renderPaper(); }
    else if (el.dataset.ri !== undefined){ rc.items[+el.dataset.ri][+el.dataset.f] = el.dataset.f === '0' ? el.value : Math.max(0, parseFloat(el.value) || 0); }
    renderReceipt();
  });
  $('r-items').addEventListener('click', e => { const b = e.target.closest('[data-rdel]'); if (!b) return; rc.items.splice(+b.dataset.rdel, 1); if (!rc.items.length) rc.items.push(['',1,0]); fillReceipt(); renderReceipt(); });
  $('r-add').addEventListener('click', () => { rc.items.push(['',1,0]); fillReceipt(); renderReceipt(); $('r-items').querySelector(`[data-ri="${rc.items.length-1}"][data-f="0"]`).focus(); });
  document.querySelectorAll('[data-rtab]').forEach(b => b.addEventListener('click', () => { $('rc-tool').dataset.tab = b.dataset.rtab; document.querySelectorAll('[data-rtab]').forEach(x => x.setAttribute('aria-pressed', x === b)); }));

  function renderReceipt(){
    const total = rc.items.reduce((a,it) => a + (+it[1]||0) * (+it[2]||0), 0);
    const paidRaw = rc.paid === '' || rc.paid === null ? total : Math.max(0, parseFloat(rc.paid) || 0);
    const paid = Math.min(paidRaw, total), bal = Math.max(0, total - paid);
    const no = 'RCT-' + String(rcNo).padStart(4,'0');
    const d = rc.when ? new Date(rc.when) : new Date();
    const when = d.toLocaleString('en-GB', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
    const ini = (inv.biz || 'Your business').split(/\s+/).map(w => w[0]).join('').slice(0,2).toUpperCase();
    const p = $('rpaper'); p.className = 'paper' + (rc.style === 'slip' ? ' slip' : ''); p.style.setProperty('--brandc', inv.col);
    const method = METHODS.find(m => m[0] === rc.method)[1];
    p.innerHTML = `
      <span class="stamp">${bal ? 'PART PAID' : 'PAID'}</span>
      <div class="pp-top">
        <div style="display:flex;gap:12px;align-items:center;${rc.style==='slip'?'flex-direction:column':''}">${LOGO ? `<span class="pp-logo img"><img src="${LOGO}" alt=""></span>` : `<span class="pp-logo">${esc(ini)}</span>`}<div class="pp-biz"><b>${esc(inv.biz || 'Your business name')}</b><span>${esc(inv.baddr || '')}</span><span>${esc(inv.bphone || '')}</span></div></div>
        <div class="pp-title"><b>Receipt</b><span>${no}</span><span>${esc(when)}</span></div>
      </div>
      <div class="pp-meta"><div><small>Received from</small><b>${esc(rc.from || 'Customer name')}</b></div><div><small>Paid by</small>${esc(method)}${rc.method !== 'cash' && rc.tx ? `<div style="color:var(--ink2);word-break:break-all">ID: ${esc(rc.tx)}</div>` : ''}</div></div>
      <table class="pp-table"><thead><tr><th>Item</th><th class="r">Qty</th><th class="r">Amount</th></tr></thead><tbody>
        ${rc.items.map(it => `<tr><td>${esc(it[0] || 'Item')}</td><td class="r">${+it[1]||0}</td><td class="r">${fmt((+it[1]||0)*(+it[2]||0))}</td></tr>`).join('')}
      </tbody></table>
      <div class="pp-sum">
        <div><span>Total</span><span>${fmt(total)}</span></div>
        <div class="tot"><span>Amount paid</span><span>${fmt(paid)}</span></div>
        ${bal ? `<div style="color:var(--ink);font-weight:700"><span>Balance due</span><span>${fmt(bal)}</span></div>` : ''}
      </div>
      <div class="words">Amount in words: <b>${esc(words(paid))}</b></div>
      ${rc.notes ? `<div class="pp-pay"><div style="grid-column:1/-1"><small>Note</small>${esc(rc.notes)}</div></div>` : ''}
      <div class="pp-foot"><span>Issued by ${esc(inv.biz || 'your business')}. Keep this receipt.</span><span>Made with Steward Eye's free receipt tool</span></div>`;
    $('r-total').textContent = fmt(paid);
    $('r-bal-l').firstChild.textContent = bal ? 'Paid so far' : 'Paid';
    const msg = `Receipt ${no} from ${inv.biz}\nReceived from: ${rc.from}\n${rc.items.filter(i=>i[0]).map(i => `• ${i[0]} x${i[1]}: ${fmt((+i[1]||0)*(+i[2]||0))}`).join('\n')}\nPaid: ${fmt(paid)} by ${method}${bal ? `\nBalance due: ${fmt(bal)}` : ''}\nThank you!`;
    $('r-wa').href = 'https://wa.me/?text=' + encodeURIComponent(msg);
  }
  $('r-wa').addEventListener('click', e => { if (!rc.from.trim()){ e.preventDefault(); $('r-from-err').textContent = 'Add who paid you.'; $('r-from').setAttribute('aria-invalid','true'); $('rc-tool').dataset.tab = 'edit'; $('r-from').focus(); } });
  fillReceipt(); renderReceipt();

  /* ================= SIGN ONLINE ================= */
  const INKS = [['#111111','Black ink'],['#1E3A8A','Blue ink']];
  const SFONTS = [['Caveat','Casual'],['Dancing Script','Classic'],['Homemade Apple','Handwritten']];
  let sgGoal = 'only';
  let sg = { mode:'draw', ink:'#111111', font:'Dancing Script', upl:null, items:[], sel:null, strokes:0, doc:null };
  seg($('sg-mode'), [['draw','Draw'],['type','Type'],['upload','Upload']], sg.mode, v => { sg.mode = v; $('sg-draw').hidden = v !== 'draw'; $('sg-type').hidden = v !== 'type'; $('sg-up').hidden = v !== 'upload'; refreshSigPreview(); });
  $('sg-ink').innerHTML = INKS.map(c => `<button type="button" class="sw" style="background:${c[0]}" data-c="${c[0]}" aria-label="${c[1]}" aria-pressed="${c[0]===sg.ink}"></button>`).join('');
  $('sg-ink').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; sg.ink = b.dataset.c; $('sg-ink').querySelectorAll('.sw').forEach(x => x.setAttribute('aria-pressed', x === b)); recolourPad(); typedPreview(); refreshSigPreview(); });
  seg($('sg-font'), SFONTS, sg.font, v => { sg.font = v; typedPreview(); refreshSigPreview(); });
  function refreshSigPreview(){
    if (sgGoal !== 'only') return;
    const src = signatureImage();
    $('sg-prev').innerHTML = src ? `<img src="${src}" alt="Your signature">` : '<p>Your signature will show here.<br>Draw, type or upload it on the left.</p>';
    $('sg-dl-png').disabled = $('sg-dl-white').disabled = !src;
  }
  function setGoal(v){
    sgGoal = v;
    $('sg-docsteps').hidden = v === 'only';
    $('sg-only').hidden = v !== 'only';
    $('sg-docwrap').hidden = v === 'only';
    document.querySelectorAll('.sg-docnum').forEach(n => n.hidden = v === 'only');
    if (v === 'only') refreshSigPreview(); else renderDoc();
  }
  const typedPreview = () => { const t = $('sg-typed'); t.textContent = $('sg-name').value || 'Your name'; t.style.fontFamily = `${fam(sg.font)}, cursive`; t.style.color = sg.ink; };
  $('sg-name').addEventListener('input', () => { typedPreview(); refreshSigPreview(); }); typedPreview();

  // Signature pad
  const pad = $('sg-pad'), px = pad.getContext('2d'); let drawing = false, last = null, pts = [];
  const strokesData = [];
  const padPos = e => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) * pad.width / r.width, (e.clientY - r.top) * pad.height / r.height]; };
  function strokeSeg(a, b){ px.strokeStyle = sg.ink; px.lineWidth = 5; px.lineCap = 'round'; px.lineJoin = 'round'; px.beginPath(); px.moveTo(a[0], a[1]); px.lineTo(b[0], b[1]); px.stroke(); }
  pad.addEventListener('pointerdown', e => { drawing = true; pad.setPointerCapture(e.pointerId); last = padPos(e); pts = [last]; strokesData.push(pts); });
  pad.addEventListener('pointermove', e => { if (!drawing) return; const p = padPos(e); strokeSeg(last, p); last = p; pts.push(p); });
  ['pointerup','pointercancel'].forEach(t => pad.addEventListener(t, () => { if (drawing) refreshSigPreview(); drawing = false; }));
  function recolourPad(){ px.clearRect(0,0,pad.width,pad.height); strokesData.forEach(s => { for (let i = 1; i < s.length; i++) strokeSeg(s[i-1], s[i]); }); }
  $('sg-clear').addEventListener('click', () => { strokesData.length = 0; px.clearRect(0,0,pad.width,pad.height); refreshSigPreview(); });
  ['sg-dl-png','sg-dl-white'].forEach(id => $(id).addEventListener('click', async () => {
    const src = signatureImage(); if (!src){ toast('Make your signature first'); return; }
    let blob = await dataUrlBlob(src);
    if (id === 'sg-dl-white'){
      const im = new Image(); im.src = src; await im.decode();
      const c = document.createElement('canvas'), p = 24; c.width = im.width + p * 2; c.height = im.height + p * 2;
      const x = c.getContext('2d'); x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, p, p);
      blob = await canvasBlob(c);
    }
    saveBlob(blob, id === 'sg-dl-png' ? 'my-signature.png' : 'my-signature-white.png'); used('sign'); toast('Saved to your downloads');
  }));

  $('sg-upfile').addEventListener('change', async e => {
    $('sg-up-err').textContent = '';
    try {
      const url = await shrink(await readImage(e.target.files[0]), 900);
      const im = new Image(); im.onload = () => {
        const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
        const d = x.getImageData(0,0,c.width,c.height); for (let i = 0; i < d.data.length; i += 4){ const v = (d.data[i] + d.data[i+1] + d.data[i+2]) / 3; if (v > 185) d.data[i+3] = 0; }
        x.putImageData(d, 0, 0); sg.upl = c.toDataURL('image/png'); const t = $('sg-up-thumb'); t.style.backgroundImage = `url("${sg.upl}")`; t.classList.add('has'); refreshSigPreview(); toast(sgGoal === 'only' ? 'Signature ready' : 'Signature ready. Now add it to the page.');
      }; im.src = url;
    } catch(m){ $('sg-up-err').textContent = m; }
    e.target.value = '';
  });

  // Turn the current signature into a cropped transparent image
  function signatureImage(){
    if (sg.mode === 'upload') return sg.upl;
    let c;
    if (sg.mode === 'type'){
      const name = $('sg-name').value.trim(); if (!name) return null;
      c = document.createElement('canvas'); const x = c.getContext('2d'); x.font = `96px ${fam(sg.font)}, cursive`; const w = Math.ceil(x.measureText(name).width) + 40;
      c.width = w; c.height = 170; const y = c.getContext('2d'); y.font = `96px ${fam(sg.font)}, cursive`; y.fillStyle = sg.ink; y.textBaseline = 'middle'; y.fillText(name, 20, 90);
      return c.toDataURL('image/png');
    }
    if (!strokesData.length) return null;
    const all = strokesData.flat(); const xs = all.map(p => p[0]), ys = all.map(p => p[1]);
    const m = 10, x0 = Math.max(0, Math.min(...xs) - m), y0 = Math.max(0, Math.min(...ys) - m), x1 = Math.min(pad.width, Math.max(...xs) + m), y1 = Math.min(pad.height, Math.max(...ys) + m);
    c = document.createElement('canvas'); c.width = Math.max(1, x1 - x0); c.height = Math.max(1, y1 - y0); c.getContext('2d').drawImage(pad, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
    return c.toDataURL('image/png');
  }

  const SAMPLE = `<div class="sample"><h4>Service agreement</h4>
    <p>This agreement is between <b>Ama's Perfumes</b> (“the client”) and <b>Steward Eye</b> (“the agency”), made on 15 November 2026.</p>
    <p><b>1. Services.</b> The agency will manage the client’s Facebook and Instagram pages, publish five posts a week and reply to messages the same day.</p>
    <p><b>2. Fees.</b> GH₵3,200 a month, paid by MoMo at the start of each month. Ad spend is paid by the client directly to Meta.</p>
    <p><b>3. Term.</b> Three months, then month to month. Either side may end the agreement with 30 days’ notice.</p>
    <p><b>4. Reporting.</b> The agency will share a short report every week.</p>
    <p><b>5. Ownership.</b> The client owns all content once paid for.</p>
    <div class="lines"><div>Client signature and date</div><div>Agency signature and date</div></div></div>`;
  function setDoc(html){ sg.doc = html; sg.items = []; sg.sel = null; renderDoc(); }
  $('sg-sample').addEventListener('click', () => { setDoc(SAMPLE); toast('Sample loaded'); });
  $('sg-doc').addEventListener('change', async e => {
    const f = e.target.files[0]; $('sg-doc-err').textContent = ''; e.target.value = '';
    if (!f) return;
    if (f.type === 'application/pdf'){ $('sg-doc-err').textContent = 'PDFs can’t be opened here yet. Upload a photo or screenshot of the page instead.'; return; }
    try { const url = await shrink(await readImage(f, 8 * 1024 * 1024), 1600); setDoc(`<img class="page" src="${url}" alt="Your document">`); }
    catch(m){ $('sg-doc-err').textContent = m; }
  });

  const docEl = $('sg-docv');
  function renderDoc(){
    const W = docEl.clientWidth || 600;
    docEl.innerHTML = (sg.doc || SAMPLE) + sg.items.map(it => {
      const style = `left:${it.x}%;top:${it.y}%;` + (it.type === 'sig' ? `width:${it.size}%;` : `font-size:${Math.round(W * it.size / 600)}px;font-family:${it.font ? fam(it.font) : UF},Arial;font-weight:600;color:#111`);
      return `<div class="placed${sg.sel === it.id ? ' sel' : ''}" data-id="${it.id}" style="${style}" tabindex="0" role="button" aria-label="${it.type === 'sig' ? 'Signature' : esc(it.text)}. Drag to move.">${it.type === 'sig' ? `<img src="${it.src}" alt="">` : esc(it.text)}</div>`;
    }).join('');
    const s = sg.items.find(i => i.id === sg.sel);
    $('sg-tools').hidden = !s; if (s){ $('sg-size').value = s.size; }
  }
  let nid = 1;
  const addItem = it => { it.id = nid++; sg.items.push(it); sg.sel = it.id; renderDoc(); };
  $('sg-add-sig').addEventListener('click', () => { const src = signatureImage(); if (!src){ toast(sg.mode === 'type' ? 'Type your name first' : sg.mode === 'upload' ? 'Upload your signature first' : 'Draw your signature first'); return; } addItem({ type:'sig', src, x:27, y:84, size:28 }); });
  $('sg-add-date').addEventListener('click', () => addItem({ type:'text', text:new Date().toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric' }), x:27, y:94, size:14 }));
  $('sg-add-name').addEventListener('click', () => addItem({ type:'text', text:$('sg-name').value.trim() || 'Your name', x:27, y:90, size:14 }));
  $('sg-size').addEventListener('input', e => { const s = sg.items.find(i => i.id === sg.sel); if (!s) return; s.size = +e.target.value; renderDoc(); });
  $('sg-del').addEventListener('click', () => { sg.items = sg.items.filter(i => i.id !== sg.sel); sg.sel = null; renderDoc(); });
  let drag = null;
  docEl.addEventListener('pointerdown', e => {
    const el = e.target.closest('.placed');
    if (!el){ if (sg.sel){ sg.sel = null; renderDoc(); } return; }
    const it = sg.items.find(i => i.id === +el.dataset.id); sg.sel = it.id;
    docEl.querySelectorAll('.placed').forEach(p => p.classList.toggle('sel', p === el)); $('sg-tools').hidden = false; $('sg-size').value = it.size;
    drag = { it, el }; docEl.setPointerCapture(e.pointerId); e.preventDefault();
  });
  docEl.addEventListener('pointermove', e => {
    if (!drag) return; const r = docEl.getBoundingClientRect();
    drag.it.x = Math.min(97, Math.max(3, (e.clientX - r.left) / r.width * 100)); drag.it.y = Math.min(98, Math.max(2, (e.clientY - r.top) / r.height * 100));
    drag.el.style.left = drag.it.x + '%'; drag.el.style.top = drag.it.y + '%';
  });
  ['pointerup','pointercancel'].forEach(t => docEl.addEventListener(t, () => { drag = null; }));
  docEl.addEventListener('keydown', e => {
    const s = sg.items.find(i => i.id === sg.sel); if (!s) return;
    const d = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] }[e.key];
    if (d){ s.x += d[0]; s.y += d[1]; renderDoc(); docEl.querySelector(`[data-id="${s.id}"]`).focus(); e.preventDefault(); }
    if (e.key === 'Delete' || e.key === 'Backspace'){ $('sg-del').click(); e.preventDefault(); }
  });
  docEl.addEventListener('focusin', e => { const el = e.target.closest('.placed'); if (el && sg.sel !== +el.dataset.id){ sg.sel = +el.dataset.id; $('sg-tools').hidden = false; $('sg-size').value = sg.items.find(i => i.id === sg.sel).size; docEl.querySelectorAll('.placed').forEach(p => p.classList.toggle('sel', p === el)); } });
  addEventListener('resize', () => { if (!$('v-sign').hidden) renderDoc(); });
  setDoc(SAMPLE);
  seg($('sg-goal'), [['only','Just my signature'],['doc','Sign a document']], sgGoal, setGoal);
  setGoal(sgGoal);

  /* ================= BRANDING KIT ================= */
  // Sizes to re-check against each platform's help pages before launch.
  const SPECS = [
    { p:'Facebook', name:'Profile picture', w:320, h:320, circle:true },
    { p:'Facebook', name:'Cover photo', w:851, h:315, note:'Phones crop the sides. Keep text in the middle.' },
    { p:'Instagram', name:'Profile picture', w:320, h:320, circle:true },
    { p:'TikTok', name:'Profile picture', w:200, h:200, circle:true },
    { p:'YouTube', name:'Profile picture', w:800, h:800, circle:true },
    { p:'YouTube', name:'Channel banner', w:2560, h:1440, safe:[1546,423], note:'Only the middle 1546 × 423 shows on every device.' },
    { p:'WhatsApp Business', name:'Profile picture', w:640, h:640, circle:true },
    { p:'X', name:'Profile picture', w:400, h:400, circle:true },
    { p:'X', name:'Header', w:1500, h:500 },
    { p:'LinkedIn', name:'Company logo', w:400, h:400 },
    { p:'LinkedIn', name:'Company cover', w:1128, h:191 },
  ];
  const PLATS = ['Facebook','Instagram','TikTok','YouTube','WhatsApp Business','X','LinkedIn'];
  const BKCOL = ['#E4572E','#111111','#1F7A4D','#1E3A8A','#7A1F5C','#F2EDE6'];
  let bk = { col:'#111111', bg:'grad', on:new Set(['Facebook','Instagram','TikTok','YouTube','WhatsApp Business']) };
  $('bk-col').innerHTML = BKCOL.map(c => `<button type="button" class="sw" style="background:${c}" data-c="${c}" aria-label="Colour ${c}" aria-pressed="${c===bk.col}"></button>`).join('') + `<input type="color" class="colorpick" id="bk-custom" value="#E4572E" aria-label="Pick your own colour">`;
  $('bk-col').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; bk.col = b.dataset.c; $('bk-col').querySelectorAll('.sw').forEach(x => x.setAttribute('aria-pressed', x === b)); drawKit(); });
  $('bk-custom').addEventListener('input', e => { bk.col = e.target.value; $('bk-col').querySelectorAll('.sw').forEach(x => x.setAttribute('aria-pressed', 'false')); drawKit(); });
  seg($('bk-bg'), [['solid','Solid'],['grad','Gradient'],['pattern','Pattern']], bk.bg, v => { bk.bg = v; drawKit(); });
  $('bk-plats').innerHTML = PLATS.map(p => `<label><input type="checkbox" value="${esc(p)}" ${bk.on.has(p) ? 'checked' : ''}>${esc(p)}</label>`).join('');
  $('bk-plats').addEventListener('change', e => { const c = e.target; c.checked ? bk.on.add(c.value) : bk.on.delete(c.value); buildKit(); });
  ['bk-name','bk-tag','bk-site','bk-safe'].forEach(id => $(id).addEventListener('input', drawKit));
  $('bk-safe').addEventListener('change', drawKit);
  $('bk-table').innerHTML = `<thead><tr><th>Platform</th><th>Image</th><th>Size (px)</th><th>Tip</th></tr></thead><tbody>${SPECS.map(s => `<tr><td>${esc(s.p)}</td><td>${esc(s.name)}</td><td>${s.w} × ${s.h}</td><td style="color:var(--muted)">${esc(s.note || (s.circle ? 'Shows as a circle. Keep your logo in the middle.' : 'Keep important text away from the edges.'))}</td></tr>`).join('')}</tbody>`;

  const hexRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const shade = (h, f) => { const [r,g,b] = hexRgb(h); const m = v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f); return `rgb(${m(r)},${m(g)},${m(b)})`; };
  const isLight = h => { const [r,g,b] = hexRgb(h); return (r*299 + g*587 + b*114) / 1000 > 160; };

  function buildKit(){
    const list = SPECS.filter(s => bk.on.has(s.p));
    $('bk-count').textContent = `${list.length} image${list.length === 1 ? '' : 's'}`;
    $('bk-kit').innerHTML = list.map((s,i) => `<div class="kit-item ${s.w / s.h > 1.3 ? 'wide' : ''}"><div class="cv"><canvas data-k="${SPECS.indexOf(s)}" aria-label="${esc(s.p + ' ' + s.name)} preview"></canvas></div><div class="lab"><b>${esc(s.p)} · ${esc(s.name)}</b><span>${s.w} × ${s.h}</span></div></div>`).join('') || '<p class="note">Pick at least one platform.</p>';
    drawKit();
  }
  function drawKit(){
    const name = $('bk-name').value.trim() || 'Your business', tag = $('bk-tag').value.trim(), site = $('bk-site').value.trim(), showSafe = !drawKit.full && $('bk-safe').checked;
    const fg = isLight(bk.col) ? '#111111' : '#FFFFFF', sub = isLight(bk.col) ? 'rgba(0,0,0,.65)' : 'rgba(255,255,255,.75)';
    (drawKit.only || document.querySelectorAll('#bk-kit canvas')).forEach(c => {
      const s = SPECS[+c.dataset.k], k = drawKit.full ? 1 : Math.min(1, 1000 / s.w); c.width = Math.round(s.w * k); c.height = Math.round(s.h * k);
      const x = c.getContext('2d'), W = c.width, H = c.height;
      if (bk.bg === 'grad'){ const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, shade(bk.col, isLight(bk.col) ? -0.05 : 0.18)); g.addColorStop(1, shade(bk.col, -0.45)); x.fillStyle = g; } else x.fillStyle = bk.col;
      x.fillRect(0, 0, W, H);
      if (bk.bg === 'pattern'){ x.fillStyle = isLight(bk.col) ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.1)'; const st = Math.max(10, Math.round(Math.min(W,H) / 14)); for (let yy = st/2; yy < H; yy += st) for (let xx = st/2; xx < W; xx += st){ x.beginPath(); x.arc(xx, yy, st * .09, 0, 7); x.fill(); } }
      const ini = name.split(/\s+/).map(w => w[0]).join('').slice(0,2).toUpperCase();
      if (s.w / s.h <= 1.3){
        const box = Math.min(W, H) * (s.circle ? .56 : .66);
        if (logoImg){ if (fg === '#FFFFFF' && bk.bg !== 'solid'){} drawLogoContain(x, logoImg, W/2, H/2, box); }
        else { x.fillStyle = fg; x.font = `800 ${Math.round(box * .62)}px ${UF}, Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ini, W/2, H/2 + box * .04); }
        if (showSafe && s.circle){ x.save(); x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.rect(0, 0, W, H); x.arc(W/2, H/2, Math.min(W,H)/2, 0, Math.PI * 2, true); x.fill('evenodd'); x.setLineDash([6,6]); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 2; x.beginPath(); x.arc(W/2, H/2, Math.min(W,H)/2 - 1, 0, 7); x.stroke(); x.restore(); }
      } else {
        const sa = s.safe ? [s.safe[0] * k, s.safe[1] * k] : [W, H];
        const ax = (W - sa[0]) / 2, ay = (H - sa[1]) / 2, pad = sa[1] * .14, lh = sa[1] - pad * 2;
        let tx = ax + pad;
        const logoBox = Math.min(lh, sa[0] * .22);
        if (logoImg){ drawLogoContain(x, logoImg, tx + logoBox / 2, ay + sa[1] / 2, logoBox); tx += logoBox + pad * .8; }
        else { x.fillStyle = fg; x.globalAlpha = .12; x.beginPath(); x.roundRect ? x.roundRect(tx, ay + (sa[1] - logoBox) / 2, logoBox, logoBox, logoBox * .22) : x.rect(tx, ay + (sa[1]-logoBox)/2, logoBox, logoBox); x.fill(); x.globalAlpha = 1; x.font = `800 ${Math.round(logoBox * .4)}px ${UF}, Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ini, tx + logoBox / 2, ay + sa[1] / 2 + 2); tx += logoBox + pad * .8; }
        const maxW = ax + sa[0] - pad - tx; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
        let fs = Math.round(lh * .3); x.font = `800 ${fs}px ${UF}, Arial`; while (x.measureText(name).width > maxW && fs > 8){ fs--; x.font = `800 ${fs}px ${UF}, Arial`; }
        const cy = ay + sa[1] / 2;
        x.fillStyle = fg; x.fillText(name, tx, cy - (tag ? fs * .05 : -fs * .35));
        if (tag){ let ts = Math.round(fs * .46); x.font = `600 ${ts}px ${UF}, Arial`; while (x.measureText(tag).width > maxW && ts > 6){ ts--; x.font = `600 ${ts}px ${UF}, Arial`; } x.fillStyle = sub; x.fillText(tag, tx, cy + ts * 1.25); }
        if (site){ const ss = Math.max(7, Math.round(fs * .34)); x.font = `600 ${ss}px ${UF}, Arial`; x.fillStyle = sub; x.fillText(site, tx, cy + fs * .5 + ss * 2.3); }
        if (showSafe && s.safe){ x.save(); x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.rect(0,0,W,H); x.rect(ax, ay, sa[0], sa[1]); x.fill('evenodd'); x.setLineDash([8,6]); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 2; x.strokeRect(ax, ay, sa[0], sa[1]); x.restore(); }
      }
    });
  }
  buildKit();

  logoListeners.push(renderPaper, renderReceipt, drawQR, drawKit);
  if (LOGO) setLogo(LOGO, false);
  document.fonts && document.fonts.ready.then(() => { drawKit(); });


  /* ================= CTA CAROUSEL ================= */
  const ICONS = {
    social:'<path d="M4 6h16v10H8l-4 4z"/>', ads:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/>',
    brand:'<path d="M12 3l2.4 5.6L20 9.5l-4.3 3.8 1.3 5.7L12 16.2 7 19l1.3-5.7L4 9.5l5.6-.9z"/>', web:'<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 8h18"/>',
    sms:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'
  };
  // Facts are about our own service, not client results
  const SVC = {
    social:{ k:'social', name:'Social media', title:'Pages planned, posted and answered every week', body:'We plan the month, make the posts and reply to messages while you run the business.', stats:[['5','posts a week on Growth'],['Same day','replies to messages'],['Weekly','numbers check']] },
    ads:{ k:'ads', name:'Ads', title:'Ads that bring messages and orders, not just likes', body:'Facebook, Instagram, TikTok, Google and YouTube, each ad with one clear goal.', stats:[['1','goal per ad'],['3','versions tested'],['Weekly','keep or cut']] },
    web:{ k:'web', name:'Website design', title:'Fast sites with WhatsApp and MoMo built in', body:'Landing pages, business sites and online stores made for phones first.', stats:[['2 wks','for a landing page'],['MoMo','and Paystack ready'],['2 wks','of free fixes']] },
    sms:{ k:'sms', name:'SMS and email', title:'Follow-ups that bring back people who almost bought', body:'Reminders, offers and thank-you messages sent from your registered business name.', stats:[['3','message follow-up'],['Opt-out','on every promo'],['Weekly','reply count']] },
    brand:{ k:'brand', name:'Branding', title:'One look and one voice, everywhere', body:'A logo people remember and simple rules so every post and page matches.', stats:[['2','logo directions'],['100%','file ownership'],['2 to 3','weeks to finish']] }
  };
  const CTAS = {
    'content-ideas':['Want us to post these for you?',['social','ads','brand']],
    'whatsapp-qr':['People scan. Then what?',['sms','social','web']],
    'invoice':['Sending invoices but chasing payments?',['sms','web','social']],
    'receipt':['Want customers to come back?',['sms','social','ads']],
    'sign':['Signing contracts with new clients?',['web','brand','social']],
    'branding-kit':['Need a logo first?',['brand','web','social']]
  };
  const chev = d => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  document.querySelectorAll('[data-cta]').forEach(root => {
    const [q, keys] = CTAS[root.dataset.cta]; const sv = SVC[keys[0]];
    root.innerHTML = `<div class="cta2-wrap"><h3>${esc(q)}</h3>
      <div class="c2-stage"><article class="c2-card" data-pos="0">
        <div class="c2-tile"><canvas data-mesh="${Object.keys(CTAS).indexOf(root.dataset.cta)}" aria-hidden="true"></canvas></div>
        <div class="c2-body"><small>${esc(sv.name)}</small><h4>${esc(sv.title)}</h4>
          <a class="c2-btn" href="https://stewardeye.com/book" target="_blank" rel="noopener">Book a free call <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>
      </article></div></div>`;
  });
  // Our wire-mesh animation inside each card tile
  function drawMesh(c, t, seed){
    const dpr = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
    if (c.width !== Math.round(w * dpr)){ c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const x = c.getContext('2d'); x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,w,h);
    const cx = w/2, cy = h/2, R = Math.min(w,h) * .42, N = 24;
    for (let i = 0; i < N; i++){
      const k = i / (N - 1); x.beginPath();
      for (let j = 0; j <= 120; j++){
        const a = j / 120 * Math.PI * 2;
        const v = Math.sin(a*2 + t*1.4 + seed + k*2.2)*.22 + Math.sin(a*3 - t*.9 + k*4 + seed*2)*.12 + Math.cos(a*5 + t*.6 + seed)*.05;
        const r = R * (.35 + .65*k) * (1 + v);
        const px2 = cx + Math.cos(a) * r * 1.1, py2 = cy + Math.sin(a) * r * .75 + (k - .5) * h * .22;
        j ? x.lineTo(px2, py2) : x.moveTo(px2, py2);
      }
      x.strokeStyle = `rgba(255,255,255,${(.08 + .45 * Math.sin(k * Math.PI)).toFixed(3)})`; x.lineWidth = .9; x.stroke();
    }
  }
  const meshes = [...document.querySelectorAll('canvas[data-mesh]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = new Set();
  const mio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
  meshes.forEach(m => { mio.observe(m); drawMesh(m, 0, 7 + (+m.dataset.mesh) * 3); });
  if (!calm){ const loop = ms => { seen.forEach(m => { const card = m.closest('.c2-card'); const speed = card && card.dataset.pos === '0' ? 1 : .35; drawMesh(m, ms / 1000 * .7 * speed, 7 + (+m.dataset.mesh) * 3); }); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  addEventListener('resize', () => meshes.forEach(m => drawMesh(m, 0, 7 + (+m.dataset.mesh) * 3)));


  /* ================= LANDING CARD ================= */
  const LP = [
    { k:'Content ideas', t:'30 post ideas ready', s:'Perfume shop in Accra', rows:[['Start on','Instagram'],['Posting','5 a week'],['Ideas','30']], h:'#content-ideas' },
    { k:'WhatsApp QR', t:'Scan to order card', s:'Opens a chat with your message typed', rows:[['Link','wa.me ready'],['Logo in the middle','Yes'],['Print size','3 cm and up']], h:'#whatsapp-qr' },
    { k:'Invoice', t:'INV-0012 sent', s:'Shared on WhatsApp with MoMo details', rows:[['Total due','GH₵ 921.50'],['Due','In 7 days'],['Reference','INV-0012']], h:'#invoice' },
    { k:'Receipt', t:'RCT-0031 issued', s:'Paid by MoMo, amount in words', rows:[['Paid','GH₵ 480.00'],['Balance','GH₵ 0.00'],['Style','Till slip']], h:'#receipt' },
    { k:'Sign online', t:'Signature ready', s:'Transparent PNG, never uploaded', rows:[['Made by','Drawing'],['Ink','Black'],['Download','PNG']], h:'#sign' },
    { k:'Branding kit', t:'11 images, sized right', s:'Profiles and banners from one logo', rows:[['Platforms','7'],['YouTube safe area','Checked'],['Download','ZIP']], h:'#branding-kit' }
  ];
  let lpi = 0;
  const lpCard = $('lp-card');
  const lpPaint = () => { const c = LP[lpi]; lpCard.innerHTML = `<span class="k">${esc(c.k)}</span><b class="t">${esc(c.t)}</b><div class="s">${esc(c.s)}</div><div class="rows">${c.rows.map(r => `<div class="rw"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join('')}</div>`; };
  lpPaint();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches){
    setInterval(() => { if ($('v-tools').hidden) return; lpCard.classList.add('out'); setTimeout(() => { lpi = (lpi + 1) % LP.length; lpPaint(); lpCard.classList.remove('out'); }, 450); }, 3200);
  }


  /* ================= LANDING ROWS ================= */
  // Decorative QR pattern for the chrome tile (not scannable)
  document.querySelectorAll('[data-qrgrid]').forEach(g => {
    let h = ''; const fin = (r,c) => { const inF = (r0,c0) => r >= r0 && r < r0+7 && c >= c0 && c < c0+7; return inF(0,0) || inF(0,14) || inF(14,0); };
    const fdark = (r,c) => { const rr = r % 14 === r ? r : r - 14, cc = c >= 14 ? c - 14 : c; const R = r >= 14 ? r - 14 : r; const C = c >= 14 ? c - 14 : c; return R === 0 || R === 6 || C === 0 || C === 6 || (R >= 2 && R <= 4 && C >= 2 && C <= 4); };
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let r = 0; r < 21; r++) for (let c = 0; c < 21; c++){ const d = fin(r,c) ? fdark(r,c) : rnd() > .52; h += `<i class="${d ? '' : 'o'}"></i>`; }
    g.innerHTML = h;
  });
  // Statement lights up word by word as you scroll
  const st = document.querySelector('[data-lit]');
  if (st){
    st.innerHTML = st.textContent.split(' ').map(w => `<span class="w">${esc(w)}</span>`).join(' ');
    const ws = [...st.querySelectorAll('.w')];
    const lit = () => { const r = st.getBoundingClientRect(), vh = innerHeight; const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35))); const n = Math.round(p * ws.length); ws.forEach((w,i) => w.classList.toggle('on', i < n)); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) ws.forEach(w => w.classList.add('on'));
    else { addEventListener('scroll', lit, { passive:true }); lit(); }
  }
  const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('shown'); rio.unobserve(e.target); } }), { threshold:.2 });
  document.querySelectorAll('.trow').forEach(r => rio.observe(r));


  /* ================= BROWSER DEMOS ================= */
  // Real screenshots of each tool, played back like someone using it
  const DEMOS = {"content-ideas": [{"img": "/img/tools/shots/content-ideas-0.jpg", "h": 1476}, {"img": "/img/tools/shots/content-ideas-1.jpg", "cursor": [250, 559], "h": 1497}, {"img": "/img/tools/shots/content-ideas-2.jpg", "cursor": [336, 372], "h": 1476}], "whatsapp-qr": [{"img": "/img/tools/shots/whatsapp-qr-0.jpg", "h": 1021}, {"img": "/img/tools/shots/whatsapp-qr-1.jpg", "cursor": [275, 386], "h": 1021}, {"img": "/img/tools/shots/whatsapp-qr-2.jpg", "cursor": [128, 730], "h": 1021}, {"img": "/img/tools/shots/whatsapp-qr-3.jpg", "cursor": [317, 808], "h": 1021}], "invoice": [{"img": "/img/tools/shots/invoice-0.jpg", "h": 1500}, {"img": "/img/tools/shots/invoice-1.jpg", "cursor": [111, 1060], "h": 1500}, {"img": "/img/tools/shots/invoice-2.jpg", "cursor": [174, 515], "h": 1500}], "receipt": [{"img": "/img/tools/shots/receipt-0.jpg", "h": 1293}, {"img": "/img/tools/shots/receipt-1.jpg", "cursor": [250, 933], "h": 1293}, {"img": "/img/tools/shots/receipt-2.jpg", "cursor": [188, 1154], "h": 1293}], "sign": [{"img": "/img/tools/shots/sign-0.jpg", "h": 743}, {"img": "/img/tools/shots/sign-1.jpg", "cursor": [250, 401], "h": 743}, {"img": "/img/tools/shots/sign-2.jpg", "cursor": [270, 160], "h": 1211}], "branding-kit": [{"img": "/img/tools/shots/branding-kit-0.jpg", "h": 1500}, {"img": "/img/tools/shots/branding-kit-1.jpg", "cursor": [82, 576], "h": 1500}, {"img": "/img/tools/shots/branding-kit-2.jpg", "cursor": [255, 654], "h": 1500}]};
  const calmDemo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const curSvg = '<svg class="cur" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l15 9.5-6.6 1.4 3.8 7.6-2.9 1.4-3.8-7.6L4 19z" fill="#fff" stroke="#000" stroke-width="1.3" stroke-linejoin="round"/></svg>';
  document.querySelectorAll('[data-demo]').forEach(scr => {
    const fr = DEMOS[scr.dataset.demo]; if (!fr) return;
    scr.innerHTML = `<div class="bw-pan">${fr.map((f,i) => `<img src="${f.img}" alt="${i === 0 ? 'Screenshot of the tool' : ''}" loading="lazy" class="${i === (calmDemo ? fr.length - 1 : 0) ? 'on' : ''}">`).join('')}</div>${calmDemo ? '' : curSvg + '<span class="rip"></span>'}`;
    if (calmDemo) return;
    const pan = scr.querySelector('.bw-pan'), imgs = [...scr.querySelectorAll('img')], cur = scr.querySelector('.cur'), rip = scr.querySelector('.rip');
    let i = 0, timer = null, visible = false, off = 0;
    const k = () => scr.clientWidth / 1280;
    const VH = 800;
    const setOff = (cy, h) => { off = Math.max(0, Math.min(cy - VH / 2, h - VH)); pan.style.transform = `translateY(${-off * k()}px)`; };
    const place = (cx, cy) => { cur.style.left = cx * k() + 'px'; cur.style.top = (cy - off) * k() + 'px'; };
    const show = n => imgs.forEach((im,j) => im.classList.toggle('on', j === n));
    const wait = ms => new Promise(r => { timer = setTimeout(r, ms); });
    async function run(){
      while (visible){
        i = 0; show(0); off = 0; pan.style.transform = 'translateY(0)'; cur.style.opacity = 1; place(1100, 700);
        await wait(1200);
        for (let n = 1; n < fr.length && visible; n++){
          const [cx, cy] = fr[n].cursor;
          setOff(cy, fr[n-1].h); await wait(700);
          place(cx, cy); await wait(1000);
          rip.style.left = cx * k() + 'px'; rip.style.top = (cy - off) * k() + 'px'; rip.classList.remove('go'); void rip.offsetWidth; rip.classList.add('go');
          await wait(250); show(n); await wait(1900);
        }
        cur.style.opacity = 0; await wait(1400);
      }
    }
    new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !visible){ visible = true; run(); }
      else if (!e.isIntersecting){ visible = false; clearTimeout(timer); }
    }), { threshold:.35 }).observe(scr);
  });

  /* ================= ROUTING ================= */
  const VIEWS = ['tools','content-ideas','whatsapp-qr','invoice','receipt','sign','branding-kit'];
  const tmenu = $('tmenu'), burger = $('burger');
  const openMenu = () => { tmenu.hidden = false; burger.setAttribute('aria-expanded','true'); document.body.style.overflow = 'hidden'; $('tm-close').focus(); };
  const closeMenu = () => { tmenu.hidden = true; burger.setAttribute('aria-expanded','false'); document.body.style.overflow = ''; };
  burger.addEventListener('click', openMenu);
  $('tm-close').addEventListener('click', () => { closeMenu(); burger.focus(); });
  tmenu.querySelectorAll('[data-mclose]').forEach(a => a.addEventListener('click', closeMenu));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !tmenu.hidden){ closeMenu(); burger.focus(); } });
  const TITLES = { tools:'Free tools for Ghana businesses', 'content-ideas':'Content ideas', 'whatsapp-qr':'WhatsApp QR code', invoice:'Invoice generator', receipt:'Receipt generator', sign:'Sign online', 'branding-kit':'Branding kit' };
  const viewOf = () => { const m = location.pathname.match(/^\/tools\/?([a-z-]*)/); const v = m ? m[1] : ''; return VIEWS.includes(v) ? v : 'tools'; };
  function route(top){
    const v = viewOf();
    VIEWS.forEach(x => $('v-' + x).hidden = x !== v);
    document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === v ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
    document.title = TITLES[v] + ' · Steward Eye';
    if (top) scrollTo(0,0);
    if (v === 'whatsapp-qr') drawQR();
    if (v === 'sign'){ renderDoc(); refreshSigPreview(); }
    if (v === 'branding-kit') drawKit();
    if (v === 'receipt'){ fillReceipt(); renderReceipt(); }
  }
  // old links like /tools#invoice still work
  const oldHash = location.hash.slice(1);
  if (VIEWS.includes(oldHash) && oldHash !== 'tools') history.replaceState(null, '', '/tools/' + oldHash);
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="/tools"]');
    if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    const v = a.getAttribute('href').replace(/^\/tools\/?/, '') || 'tools';
    if (!VIEWS.includes(v)) return;
    e.preventDefault();
    if (location.pathname !== a.pathname){ history.pushState(null, '', a.getAttribute('href')); if (window.SE) SE.track('pv'); }
    route(true);
  });
  addEventListener('popstate', () => route(true));
  route(false);
})();
