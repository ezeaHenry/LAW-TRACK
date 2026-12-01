import QRCode from 'qrcode';

/**
 * Generate QR code as data URL
 * @param {String} data - Data to encode in QR code
 * @param {Object} options - QR code options
 * @returns {Promise<String>} Data URL of QR code
 */
export const generateQRCode = async (data, options = {}) => {
  const defaultOptions = {
    width: 300,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
    errorCorrectionLevel: 'H',
  };

  const mergedOptions = { ...defaultOptions, ...options };

  try {
    const dataURL = await QRCode.toDataURL(data, mergedOptions);
    return dataURL;
  } catch (error) {
    throw new Error('Failed to generate QR code');
  }
};

/**
 * Generate QR code as buffer
 * @param {String} data - Data to encode in QR code
 * @param {Object} options - QR code options
 * @returns {Promise<Buffer>} Buffer of QR code
 */
export const generateQRCodeBuffer = async (data, options = {}) => {
  const defaultOptions = {
    width: 300,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
    errorCorrectionLevel: 'H',
  };

  const mergedOptions = { ...defaultOptions, ...options };

  try {
    const buffer = await QRCode.toBuffer(data, mergedOptions);
    return buffer;
  } catch (error) {
    throw new Error('Failed to generate QR code buffer');
  }
};
