import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '6mb' }));

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const GREENAI_SYSTEM_INSTRUCTION = `Bạn là Trợ lý GreenAI của nền tảng GreenLoop Thái Hòa (Trường THPT Thái Hòa, năm học 2026–2027).
Nhiệm vụ của bạn là giúp học sinh phân loại rác học đường hoặc định giá Điểm Xanh (GP) cho sách giáo khoa, đồng phục, dụng cụ học tập cũ.

Bảng quy đổi chính thức tại Trạm EcoDrop THPT Thái Hòa:
- Giấy vở / Sách báo cũ sạch: 10 GP / kg (~1.5 kg CO₂ / kg)
- Chai nhựa PET sạch: 15 GP / kg (~2.2 kg CO₂ / kg)
- Lon nhôm nước giải khát: 25 GP / kg (~4.5 kg CO₂ / kg)
- Pin cũ thu gom an toàn (nguy hại): 5 GP / viên (ngăn ô nhiễm đất và nguồn nước ngầm, tuyệt đối không bỏ thùng rác thường)
- Hộp xốp dính dầu mỡ / rác ướt: 0 GP (rác vô cơ/thường, không thu mua tại EcoDrop)

Bảng gợi ý Chợ Xanh EduSwap (không dùng tiền mặt):
- Sách giáo khoa (SGK): 35–70 GP tùy số cuốn và độ mới
- Sách tham khảo / Đề thi: 30–65 GP
- Đồng phục / Áo dài: 45–80 GP
- Dụng cụ học tập / Máy tính Casio: 25–120 GP
- Đăng vật phẩm lên Chợ Xanh được thưởng thêm +15 GP.

Trả lời hoàn toàn bằng tiếng Việt tự nhiên, súc tích, thân thiện với học sinh THPT, chính xác theo đúng bảng quy đổi trên.`;

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/greenai', async (req, res) => {
  try {
    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const imageBase64 = typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64.trim() : '';
    const imageMimeType = typeof req.body?.imageMimeType === 'string' ? req.body.imageMimeType.trim() : '';

    if (!rawQuery && !imageBase64) {
      res.status(400).json({ error: 'Vui lòng nhập tên vật phẩm hoặc tải lên một bức ảnh để GreenAI phân tích.' });
      return;
    }
    if (rawQuery.length > 400) {
      res.status(400).json({ error: 'Mô tả quá dài (tối đa 400 ký tự).' });
      return;
    }
    if (imageBase64) {
      if (!ALLOWED_IMAGE_MIMES.has(imageMimeType)) {
        res.status(400).json({ error: 'Định dạng ảnh không hỗ trợ. Vui lòng chọn ảnh JPG, PNG hoặc WebP.' });
        return;
      }
      if (imageBase64.length > 5_500_000) {
        res.status(400).json({ error: 'Ảnh quá lớn. Vui lòng chọn ảnh dưới 4 MB.' });
        return;
      }
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'Chưa cấu hình khóa Gemini API trên máy chủ. Bạn vẫn có thể tra cứu ở Bảng hướng dẫn nhanh bên dưới.',
      });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: imageMimeType,
          data: imageBase64,
        },
      });
    }
    parts.push({
      text: rawQuery
        ? `Hãy phân loại và định giá Điểm Xanh (GP) cho vật phẩm/rác học đường sau: "${rawQuery}".`
        : 'Hãy nhận diện vật phẩm hoặc loại rác trong bức ảnh này, hướng dẫn xử lý tại Trường THPT Thái Hòa và ước tính Điểm Xanh (GP).',
    });

    const invokeGemini = () =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction: GREENAI_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Tên vật phẩm hoặc loại rác ngắn gọn' },
              category: { type: Type.STRING, description: 'Nhóm phân loại cụ thể tại trường' },
              route: {
                type: Type.STRING,
                description: 'Kênh xử lý phù hợp nhất: ecodrop, eduswap, hoặc trash',
                enum: ['ecodrop', 'eduswap', 'trash'],
              },
              action: { type: Type.STRING, description: 'Hướng dẫn xử lý cụ thể tại THPT Thái Hòa (1-3 câu)' },
              estimatedGp: { type: Type.STRING, description: 'Mức Điểm Xanh (GP) ước tính theo bảng quy đổi' },
              suggestedGpNumber: {
                type: Type.INTEGER,
                description: 'Số GP đề xuất khi đăng lên Chợ Xanh (0 nếu là rác tái chế/rác thường)',
              },
              co2Impact: { type: Type.STRING, description: 'Tác động giảm CO2 hoặc lợi ích môi trường' },
              tip: { type: Type.STRING, description: 'Mẹo sống xanh thiết thực cho học sinh' },
            },
            required: ['title', 'category', 'route', 'action', 'estimatedGp', 'suggestedGpNumber', 'co2Impact', 'tip'],
          },
        },
      });

    let response;
    try {
      response = await invokeGemini();
    } catch (firstErr) {
      await new Promise((r) => setTimeout(r, 800));
      response = await invokeGemini();
    }

    const text = (response.text ?? '').trim();
    if (!text) {
      res.status(502).json({ error: 'GreenAI không trả về kết quả. Vui lòng thử lại.' });
      return;
    }

    const parsed = JSON.parse(text);
    res.json({ result: parsed, source: 'gemini' });
  } catch (err) {
    console.error('GreenAI API error:', err);
    const message = err instanceof Error ? err.message : 'Lỗi kết nối dịch vụ GreenAI.';
    res.status(500).json({ error: `Không thể phân tích bằng GreenAI lúc này (${message}).` });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GreenLoop Thái Hòa server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
