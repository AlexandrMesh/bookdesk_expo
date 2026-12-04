import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';

export type SheetCover = {
  /** Zero-based worksheet row. Row 0 is the header. */
  row: number;
  bytes: Uint8Array;
};

const COVER_COL_PX = 78;
const COVER_ROW_PT = 96;

export const coverColumnWidth = { wpx: COVER_COL_PX };
export const coverRowHeight = { hpt: COVER_ROW_PT };
export const headerRowHeight = { hpt: 18 };

const drawingXml = (covers: SheetCover[]) => {
  const anchors = covers
    .map((cover, index) => {
      const id = index + 1;
      return `<xdr:twoCellAnchor editAs="oneCell"><xdr:from><xdr:col>0</xdr:col><xdr:colOff>50000</xdr:colOff><xdr:row>${cover.row}</xdr:row><xdr:rowOff>30000</xdr:rowOff></xdr:from><xdr:to><xdr:col>0</xdr:col><xdr:colOff>690000</xdr:colOff><xdr:row>${cover.row + 1}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${id}" name="Cover${id}"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId${id}"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:twoCellAnchor>`;
    })
    .join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${anchors}</xdr:wsDr>`;
};

const drawingRels = (covers: SheetCover[]) => {
  const items = covers
    .map((_, index) => {
      const id = index + 1;
      return `<Relationship Id="rId${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/cover${id}.jpeg"/>`;
    })
    .join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${items}</Relationships>`;
};

const sheetRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/></Relationships>`;

/** Puts resized JPEGs into the first worksheet's cover column. */
export const embedCoverImages = (xlsx: Uint8Array, covers: SheetCover[]): Uint8Array => {
  if (!covers.length) return xlsx;
  const files = unzipSync(xlsx);
  const sheetKey = 'xl/worksheets/sheet1.xml';
  const sheet = strFromU8(files[sheetKey]);
  if (!sheet.includes('<drawing ')) {
    files[sheetKey] = strToU8(sheet.replace('</worksheet>', '<drawing r:id="rId1"/></worksheet>'));
  }
  files['xl/worksheets/_rels/sheet1.xml.rels'] = strToU8(sheetRels);
  files['xl/drawings/drawing1.xml'] = strToU8(drawingXml(covers));
  files['xl/drawings/_rels/drawing1.xml.rels'] = strToU8(drawingRels(covers));
  covers.forEach((cover, index) => {
    files[`xl/media/cover${index + 1}.jpeg`] = cover.bytes;
  });
  const typesKey = '[Content_Types].xml';
  const types = strFromU8(files[typesKey]);
  if (!types.includes('/xl/drawings/drawing1.xml')) {
    files[typesKey] = strToU8(
      types.replace(
        '</Types>',
        '<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/></Types>',
      ),
    );
  }
  return zipSync(files, { level: 6 });
};
