import { GridExceljsProcessInput } from '@mui/x-data-grid-premium';

/**
 * Creates Excel preprocessing function to set sheet name and default row height
 * @param sheetName - The name to use for the Excel sheet tab
 * @returns Preprocessing function for Excel export
 */
export const createExcelPreProcess = (sheetName: string) => {
  return async ({ workbook, worksheet }: GridExceljsProcessInput) => {
    // Set sheet name
    worksheet.name = sheetName;
    
    // Set default row height
    worksheet.properties.defaultRowHeight = 20;
  };
};

/**
 * Creates Excel postprocessing function to style headers, adjust column widths, and enable filters
 * @returns Postprocessing function for Excel export
 */
export const createExcelPostProcess = () => {
  return async ({ workbook, worksheet }: GridExceljsProcessInput) => {
    // Get the header row (first row with data)
    const headerRow = worksheet.getRow(1);
    
    // Style header row: make it bold
    headerRow.eachCell(cell => {
      cell.font = {
        bold: true,
        size: 11,
      };
      cell.alignment = {
        vertical: 'middle',
        horizontal: 'left',
      };
    });
    
    // Auto-adjust column widths based on content
    worksheet.columns.forEach((column, index) => {
      if (column) {
        let maxLength = 0;
        
        // Check header length
        const headerCell = headerRow.getCell(index + 1);
        if (headerCell.value) {
          maxLength = String(headerCell.value).length;
        }
        
        // Check data cell lengths
        worksheet.eachRow((row, rowNumber) => {
          if (rowNumber > 1) { // Skip header row
            const cell = row.getCell(index + 1);
            if (cell.value) {
              const cellLength = String(cell.value).length;
              if (cellLength > maxLength) {
                maxLength = cellLength;
              }
            }
          }
        });
        
        // Set column width with some padding (add 2 for padding)
        column.width = Math.min(Math.max(maxLength + 2, 10), 50); // Min 10, Max 50
      }
    });
    
    // Enable autofilter on the header row
    // Determine the last column with data
    let lastHeaderColumn = 1;
    headerRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      if (cell.value !== null && cell.value !== undefined && cell.value !== '') {
        lastHeaderColumn = colNumber;
      }
    });
    
    // Calculate the cell addresses for autofilter
    const firstHeaderCell = headerRow.getCell(1).address; // e.g., 'A1'
    const lastHeaderCell = headerRow.getCell(lastHeaderColumn).address; // e.g., 'D1'
    
    // Enable autofilter on the header row
    worksheet.autoFilter = `${firstHeaderCell}:${lastHeaderCell}`;
  };
};

