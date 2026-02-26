const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3510;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Color utility functions
function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(x).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToRgb(h, s, l) {
  h /= 360; s /= 100; l /= 100;
  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}

// Generate random color palette
function generateRandomPalette(count = 5) {
  const palette = [];
  const baseHue = Math.random() * 360;
  
  for (let i = 0; i < count; i++) {
    const hue = (baseHue + (i * (360 / count))) % 360;
    const sat = 50 + Math.random() * 40;
    const light = 40 + Math.random() * 40;
    const rgb = hslToRgb(hue, sat, light);
    palette.push({
      hex: rgbToHex(rgb.r, rgb.g, rgb.b),
      rgb: { r: rgb.r, g: rgb.g, b: rgb.b },
      hsl: { h: Math.round(hue), s: Math.round(sat), l: Math.round(light) }
    });
  }
  return palette;
}

// Generate complementary colors
function getComplementaryColors(hex) {
  const rgb = hexToRgb(hex);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  
  const complementary = (hsl.h + 180) % 360;
  const compRgb = hslToRgb(complementary, hsl.s, hsl.l);
  
  return [
    { hex, name: 'Base' },
    { hex: rgbToHex(compRgb.r, compRgb.g, compRgb.b), name: 'Complementary' }
  ];
}

// Generate triadic colors
function getTriadicColors(hex) {
  const rgb = hexToRgb(hex);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  
  return [
    { hex, name: 'Base' },
    { hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 120) % 360, hsl.s, hsl.l))), name: 'Triadic 1' },
    { hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 240) % 360, hsl.s, hsl.l))), name: 'Triadic 2' }
  ];
}

// Generate analogous colors
function getAnalogousColors(hex) {
  const rgb = hexToRgb(hex);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  
  return [
    { hex: rgbToHex(...Object.values(hslToRgb((hsl.h - 30 + 360) % 360, hsl.s, hsl.l))), name: 'Analogous -' },
    { hex, name: 'Base' },
    { hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 30) % 360, hsl.s, hsl.l))), name: 'Analogous +' }
  ];
}

// Generate split complementary
function getSplitComplementary(hex) {
  const rgb = hexToRgb(hex);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  
  return [
    { hex, name: 'Base' },
    { hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 150) % 360, hsl.s, hsl.l))), name: 'Split 1' },
    { hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 210) % 360, hsl.s, hsl.l))), name: 'Split 2' }
  ];
}

// Generate tetradic colors
function getTetradicColors(hex) {
  const rgb = hexToRgb(hex);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  
  return [
    { hex, name: 'Base' },
    { hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 90) % 360, hsl.s, hsl.l))), name: 'Tetradic 1' },
    { hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 180) % 360, hsl.s, hsl.l))), name: 'Tetradic 2' },
    { hex: rgbToHex(...Object.values(hslToRgb((hsl.h + 270) % 360, hsl.s, hsl.l))), name: 'Tetradic 3' }
  ];
}

// Generate gradient
function generateGradient(startHex, endHex, steps = 5) {
  const startRgb = hexToRgb(startHex);
  const endRgb = hexToRgb(endHex);
  const gradient = [];
  
  for (let i = 0; i < steps; i++) {
    const ratio = i / (steps - 1);
    const r = Math.round(startRgb.r + (endRgb.r - startRgb.r) * ratio);
    const g = Math.round(startRgb.g + (endRgb.g - startRgb.g) * ratio);
    const b = Math.round(startRgb.b + (endRgb.b - startRgb.b) * ratio);
    gradient.push(rgbToHex(r, g, b));
  }
  
  return gradient;
}

// Extract colors from image using simple algorithm
function extractColorsFromImage(imagePath, count = 5) {
  try {
    const getPixels = require('get-pixels');
    const quantize = require('quantize');
    
    return new Promise((resolve, reject) => {
      getPixels(imagePath, (err, pixels) => {
        if (err) {
          reject(err);
          return;
        }
        
        const pixelArray = [];
        const data = pixels.data;
        const step = Math.max(1, Math.floor(data.length / 4 / 10000)); // Sample pixels
        
        for (let i = 0; i < data.length; i += 4 * step) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          
          if (a > 128) { // Not transparent
            pixelArray.push([r, g, b]);
          }
        }
        
        if (pixelArray.length === 0) {
          resolve(generateRandomPalette(count));
          return;
        }
        
        const colorMap = quantize(pixelArray, count);
        const palette = colorMap.palette().map(rgb => ({
          hex: rgbToHex(rgb[0], rgb[1], rgb[2]),
          rgb: { r: rgb[0], g: rgb[1], b: rgb[2] }
        }));
        
        resolve(palette);
      });
    });
  } catch (error) {
    console.error('Color extraction error:', error);
    return Promise.resolve(generateRandomPalette(count));
  }
}

// Routes

// Get random palette
app.get('/api/palette/random', (req, res) => {
  const count = parseInt(req.query.count) || 5;
  res.json({ palette: generateRandomPalette(count) });
});

// Get color theory
app.get('/api/color-theory/:type', (req, res) => {
  const { type } = req.params;
  const { color } = req.query;
  
  if (!color) {
    return res.status(400).json({ error: 'Color parameter required' });
  }
  
  let result;
  switch (type) {
    case 'complementary':
      result = getComplementaryColors(color);
      break;
    case 'triadic':
      result = getTriadicColors(color);
      break;
    case 'analogous':
      result = getAnalogousColors(color);
      break;
    case 'split-complementary':
      result = getSplitComplementary(color);
      break;
    case 'tetradic':
      result = getTetradicColors(color);
      break;
    default:
      return res.status(400).json({ error: 'Invalid color theory type' });
  }
  
  res.json({ colors: result });
});

// Generate gradient
app.get('/api/gradient', (req, res) => {
  const { start, end, steps } = req.query;
  
  if (!start || !end) {
    return res.status(400).json({ error: 'Start and end colors required' });
  }
  
  const gradient = generateGradient(start, end, parseInt(steps) || 5);
  res.json({ gradient });
});

// Upload and extract colors
app.post('/api/extract-colors', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }
    
    const count = parseInt(req.query.count) || 5;
    const palette = await extractColorsFromImage(req.file.path, count);
    
    // Clean up uploaded file
    fs.unlinkSync(req.file.path);
    
    res.json({ palette });
  } catch (error) {
    console.error('Extract colors error:', error);
    res.status(500).json({ error: 'Failed to extract colors' });
  }
});

// Export palette
app.post('/api/export', (req, res) => {
  const { palette, format } = req.body;
  
  if (!palette || !format) {
    return res.status(400).json({ error: 'Palette and format required' });
  }
  
  let output;
  
  switch (format) {
    case 'css':
      output = ':root {\n' + palette.map((color, i) => 
        `  --color-${i + 1}: ${color.hex};`
      ).join('\n') + '\n}';
      break;
    case 'scss':
      output = palette.map((color, i) => 
        `$color-${i + 1}: ${color.hex};`
      ).join('\n');
      break;
    case 'json':
      output = JSON.stringify(palette, null, 2);
      break;
    case 'tailwind':
      output = 'colors: {\n' + palette.map((color, i) => 
        `    'brand-${i + 1}': '${color.hex}',`
      ).join('\n') + '\n  }';
      break;
    default:
      return res.status(400).json({ error: 'Invalid format' });
  }
  
  res.json({ output });
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`🎨 Color Palette Generator running on http://localhost:${PORT}`);
});
