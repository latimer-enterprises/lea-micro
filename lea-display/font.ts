/** font.ts carries the 6x8 font the OLED prints labels with, packed as five column bytes per glyph, and draws one line of those glyphs as pixels. */
// The packing keeps the whole font in a few hundred bytes of the 64 KB package.
namespace leaDisplay {

    /** The glyphs for ASCII 32 to 95, five column bytes of two hex digits each. */
    const OLED_FONT = ""
        + "000000000000005f00000003000300147f147f14242a7f2a12231308646236495522500000030000"
        + "001c2241000041221c002a1c3e1c2a08083e08080040301000080808080800606000004030080601"
        + "3e5149453e00427f4000426151494641494949361814127f1027454545393c4a4949300171090503"
        + "3649494936064949291e003636000000563600000814224100141414141400412214080201510906"
        + "3e415d551e7e0909097e7f494949363e414141227f4141221c7f494949417f090909013e4149493a"
        + "7f0808087f00417f41002040413f017f081422417f404040407f020c027f7f0408107f3e4141413e"
        + "7f090909063e4151215e7f09192946464949493101017f01013f4040403f1f2040201f7f2018207f"
        + "631408146303047804036151494543007f41410003040810600041417f0004020102044040404040";

    /** The degree sign, a small ring at the top of the cell, drawn for the ° character. */
    const DEGREE_GLYPH = "0609090600";

    /** The value of one hexadecimal digit, which a glyph packs two of per column. */
    function hexValue(digit: string): number {
        const at = "0123456789abcdef".indexOf(digit);
        return at < 0 ? 0 : at;
    }

    /** Draw a line of text at a pixel point, calling plot for each lit pixel. */
    //% hidden
    export function drawOledText(x: number, y: number, line: string, limit: number,
        plot: (x: number, y: number) => void): void {
        const count = Math.min(line.length, limit);
        for (let i = 0; i < count; i++) drawGlyph(x + i * 6, y, line.charAt(i), plot);
    }

    /** Draw one character as five columns of pixels, in upper case only, plus the degree sign. */
    function drawGlyph(x: number, y: number, letter: string,
        plot: (x: number, y: number) => void): void {
        let code = letter.toUpperCase().charCodeAt(0);
        let table = OLED_FONT;
        /** The first column byte of this glyph in its table. */
        let start = 0;
        if (code == 176) table = DEGREE_GLYPH;
        else {
            if (code < 32 || code > 95) code = 63;
            start = (code - 32) * 10;
        }
        for (let column = 0; column < 5; column++) {
            const bits = hexValue(table.charAt(start + column * 2)) * 16
                + hexValue(table.charAt(start + column * 2 + 1));
            for (let row = 0; row < 7; row++) {
                if ((bits & (1 << row)) !== 0) plot(x + column, y + row);
            }
        }
    }
}
