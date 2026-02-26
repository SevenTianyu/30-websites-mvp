const express = require('express');
const multer = require('multer');
const { PDFDocument } = require('pdf-lib');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const cors = require('cors');
const archiver = require('archiver');
const { fromPath } = require('pdf2pic');

const app = express();
const PORT = 3505;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 确保上传和输出目录存在
const UPLOAD_DIR = path.join(__dirname, 'uploads');
const OUTPUT_DIR = path.join(__dirname, 'outputs');

async function ensureDirs() {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
}

// 文件存储配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB限制
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('只接受PDF文件'));
    }
  }
});

// 清理过期文件
async function cleanupOldFiles() {
  try {
    const dirs = [UPLOAD_DIR, OUTPUT_DIR];
    const now = Date.now();
    const maxAge = 60 * 60 * 1000; // 1小时

    for (const dir of dirs) {
      const files = await fs.readdir(dir);
      for (const file of files) {
        const filePath = path.join(dir, file);
        const stats = await fs.stat(filePath);
        if (now - stats.mtime.getTime() > maxAge) {
          await fs.unlink(filePath).catch(() => {});
        }
      }
    }
  } catch (err) {
    console.error('清理文件失败:', err);
  }
}

// PDF合并
app.post('/api/merge', upload.array('pdfs', 20), async (req, res) => {
  try {
    const mergedPdf = await PDFDocument.create();
    
    for (const file of req.files) {
      const pdfBytes = await fs.readFile(file.path);
      const pdf = await PDFDocument.load(pdfBytes);
      const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      copiedPages.forEach(page => mergedPdf.addPage(page));
    }

    const mergedPdfBytes = await mergedPdf.save();
    const outputName = `merged-${uuidv4()}.pdf`;
    const outputPath = path.join(OUTPUT_DIR, outputName);
    await fs.writeFile(outputPath, mergedPdfBytes);

    // 清理上传文件
    await Promise.all(req.files.map(f => fs.unlink(f.path).catch(() => {})));

    res.json({ 
      success: true, 
      downloadUrl: `/download/${outputName}`,
      filename: 'merged.pdf'
    });
  } catch (err) {
    console.error('合并PDF失败:', err);
    res.status(500).json({ success: false, error: '合并PDF失败' });
  }
});

// PDF拆分
app.post('/api/split', upload.single('pdf'), async (req, res) => {
  try {
    const { pages } = req.body;
    const pageNumbers = pages.split(',').flatMap(range => {
      if (range.includes('-')) {
        const [start, end] = range.split('-').map(Number);
        return Array.from({ length: end - start + 1 }, (_, i) => start + i);
      }
      return [Number(range)];
    });

    const pdfBytes = await fs.readFile(req.file.path);
    const pdf = await PDFDocument.load(pdfBytes);
    const outputFiles = [];

    for (let i = 0; i < pageNumbers.length; i++) {
      const pageNum = pageNumbers[i] - 1;
      if (pageNum < 0 || pageNum >= pdf.getPageCount()) continue;

      const newPdf = await PDFDocument.create();
      const [copiedPage] = await newPdf.copyPages(pdf, [pageNum]);
      newPdf.addPage(copiedPage);

      const outputName = `split-page-${pageNumbers[i]}-${uuidv4()}.pdf`;
      const outputPath = path.join(OUTPUT_DIR, outputName);
      await fs.writeFile(outputPath, await newPdf.save());
      outputFiles.push(outputName);
    }

    // 创建ZIP文件
    if (outputFiles.length > 1) {
      const zipName = `split-${uuidv4()}.zip`;
      const zipPath = path.join(OUTPUT_DIR, zipName);
      const output = require('fs').createWriteStream(zipPath);
      const archive = archiver('zip', { zlib: { level: 9 } });

      await new Promise((resolve, reject) => {
        output.on('close', resolve);
        archive.on('error', reject);
        archive.pipe(output);
        
        outputFiles.forEach((file, idx) => {
          archive.file(path.join(OUTPUT_DIR, file), { name: `page-${pageNumbers[idx]}.pdf` });
        });
        
        archive.finalize();
      });

      // 清理临时PDF文件
      await Promise.all(outputFiles.map(f => fs.unlink(path.join(OUTPUT_DIR, f)).catch(() => {})));
      await fs.unlink(req.file.path).catch(() => {});

      res.json({ 
        success: true, 
        downloadUrl: `/download/${zipName}`,
        filename: 'split-pages.zip'
      });
    } else if (outputFiles.length === 1) {
      const finalName = `split-${uuidv4()}.pdf`;
      await fs.rename(
        path.join(OUTPUT_DIR, outputFiles[0]),
        path.join(OUTPUT_DIR, finalName)
      );
      await fs.unlink(req.file.path).catch(() => {});

      res.json({ 
        success: true, 
        downloadUrl: `/download/${finalName}`,
        filename: 'split.pdf'
      });
    } else {
      res.status(400).json({ success: false, error: '无效的页码' });
    }
  } catch (err) {
    console.error('拆分PDF失败:', err);
    res.status(500).json({ success: false, error: '拆分PDF失败' });
  }
});

// PDF压缩
app.post('/api/compress', upload.single('pdf'), async (req, res) => {
  try {
    const { quality = 'medium' } = req.body;
    const pdfBytes = await fs.readFile(req.file.path);
    const pdf = await PDFDocument.load(pdfBytes);

    // 根据质量级别设置压缩参数
    const qualitySettings = {
      low: { useObjectStreams: true },
      medium: { useObjectStreams: true, updateMetadata: true },
      high: { useObjectStreams: true }
    };

    const compressedBytes = await pdf.save(qualitySettings[quality] || qualitySettings.medium);
    
    const outputName = `compressed-${uuidv4()}.pdf`;
    const outputPath = path.join(OUTPUT_DIR, outputName);
    await fs.writeFile(outputPath, compressedBytes);

    await fs.unlink(req.file.path).catch(() => {});

    const originalSize = pdfBytes.length;
    const compressedSize = compressedBytes.length;
    const reduction = ((originalSize - compressedSize) / originalSize * 100).toFixed(1);

    res.json({ 
      success: true, 
      downloadUrl: `/download/${outputName}`,
      filename: 'compressed.pdf',
      stats: {
        originalSize,
        compressedSize,
        reduction: Math.max(0, reduction)
      }
    });
  } catch (err) {
    console.error('压缩PDF失败:', err);
    res.status(500).json({ success: false, error: '压缩PDF失败' });
  }
});

// PDF转图片
app.post('/api/convert-to-images', upload.single('pdf'), async (req, res) => {
  try {
    const { format = 'png', dpi = '150' } = req.body;
    const pdfPath = req.file.path;
    const outputName = `images-${uuidv4()}.zip`;
    const zipPath = path.join(OUTPUT_DIR, outputName);

    const options = {
      density: parseInt(dpi),
      saveFilename: 'page',
      savePath: OUTPUT_DIR,
      format: format,
      width: undefined,
      height: undefined
    };

    const convert = fromPath(pdfPath, options);
    const response = await convert.bulk(-1);

    // 创建ZIP文件
    const output = require('fs').createWriteStream(zipPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    await new Promise((resolve, reject) => {
      output.on('close', resolve);
      archive.on('error', reject);
      archive.pipe(output);

      response.forEach((result, idx) => {
        if (result.path) {
          archive.file(result.path, { name: `page-${idx + 1}.${format}` });
        }
      });

      archive.finalize();
    });

    // 清理临时图片文件
    await Promise.all(response.map(r => 
      r.path ? fs.unlink(r.path).catch(() => {}) : Promise.resolve()
    ));
    await fs.unlink(pdfPath).catch(() => {});

    res.json({ 
      success: true, 
      downloadUrl: `/download/${outputName}`,
      filename: `pdf-pages.${format}.zip`,
      pageCount: response.length
    });
  } catch (err) {
    console.error('转换PDF失败:', err);
    res.status(500).json({ success: false, error: '转换PDF失败: ' + err.message });
  }
});

// 文件下载
app.get('/download/:filename', async (req, res) => {
  try {
    const filePath = path.join(OUTPUT_DIR, req.params.filename);
    const stats = await fs.stat(filePath);
    
    if (!stats.isFile()) {
      return res.status(404).send('文件不存在');
    }

    res.download(filePath, req.query.filename || req.params.filename, (err) => {
      if (err) {
        console.error('下载失败:', err);
      }
    });
  } catch (err) {
    res.status(404).send('文件不存在');
  }
});

// 启动服务器
ensureDirs().then(() => {
  app.listen(PORT, () => {
    console.log(`PDF工具套件服务器运行在 http://localhost:${PORT}`);
  });

  // 每小时清理一次旧文件
  setInterval(cleanupOldFiles, 60 * 60 * 1000);
});

// 错误处理
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: err.message || '服务器错误' });
});
