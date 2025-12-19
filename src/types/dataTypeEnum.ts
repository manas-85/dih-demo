export enum DataTypeEnum
 
{
 
    /// <summary>
 
    /// Single-line text input (max 100 chars)
 
    /// </summary>
 
    Text = 1,
 
 
 
    /// <summary>
 
    /// Date picker (date only, no time)
 
    /// </summary>
 
    Date = 2,
 
 
 
    /// <summary>
 
    /// Date and time picker
 
    /// </summary>
 
    DateTime = 3,
 
 
 
    /// <summary>
 
    /// Dropdown selection field with configurable options
 
    /// </summary>
 
    Dropdown = 4,
 
 
 
    /// <summary>
 
    /// Image/photo upload (jpg/png, max 5MB)
 
    /// </summary>
 
    Image = 5,
 
 
 
    /// <summary>
 
    /// Document file upload (PDF, Word, Excel, PowerPoint, Text, RTF, CSV, Markdown, max 10MB)
 
    /// </summary>
 
    Document = 6,
 
 
 
    /// <summary>
 
    /// Decimal number with configurable precision (2 or 4 decimal places)
 
    /// Range: -999,999.9999 to 999,999.9999
 
    /// </summary>
 
    Decimal = 7,
 
 
 
    /// <summary>
 
    /// Phone number following E.164 format: +CountryCode Number
 
    /// Digits only, maximum 15 characters
 
    /// </summary>
 
    PhoneNumber = 8,
 
 
 
    /// <summary>
 
    /// Whole number (no decimals, digits only, max 10 digits)
 
    /// </summary>
 
    WholeNumber = 9,

    /// <summary>
    /// Media upload (image/video/audio) with configurable allowed types
    /// </summary>
    Media = 10,
    

    /// <summary>
    /// Multi-line text input (max 500 chars)
    /// </summary>
    Notes = 11,

       /// <summary>
   /// Longitude coordinate (-180.0000 to 180.0000)
   /// </summary>
   Longitude = 12,

   /// <summary>
   /// Latitude coordinate (-90.0000 to 90.0000)
   /// </summary>
   Latitude = 13,

   /// <summary>
   /// Email address
   /// </summary>

   Email = 14,

   /// <summary>
   /// Bar code
   /// </summary>
   BarCode = 15,
}
 
 