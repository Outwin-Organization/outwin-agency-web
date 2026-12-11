import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { createClient } from '@sanity/client';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, '../../../../');
const sourceRoot = path.resolve(repoRoot, '../project-clean-base');
const sourceDataPath = path.join(sourceRoot, 'src/features/blog/data/blogs.js');
const sourceImagesPath = path.join(sourceRoot, 'public/Blogs Cover');
const envPath = path.join(repoRoot, '.env.local');

const categoryTranslations = {
  'Digital Marketing': 'التسويق الرقمي',
  Branding: 'العلامة التجارية والهوية البصرية',
  'Media Production': 'الإنتاج الإعلامي',
  Printing: 'الطباعة والمواد التسويقية',
  'Web Development': 'تطوير المواقع',
  Events: 'الفعاليات والمعارض',
};

const blogTranslations = {
  'digital-marketing': {
    title: 'خدمات التسويق الرقمي التي تحقق نموًا حقيقيًا للأعمال',
    summary:
      'في المشهد الرقمي التنافسي اليوم، لم يعد امتلاك حضور قوي على الإنترنت أمرًا اختياريًا، بل أصبح ضرورة. اكتشف كيف يمكن للاستراتيجيات القائمة على البيانات أن تحدث تحولًا حقيقيًا في علامتك التجارية.',
    paragraphs: [
      'في المشهد الرقمي التنافسي اليوم، لم يعد امتلاك حضور قوي على الإنترنت أمرًا اختياريًا، بل أصبح ضرورة. يلعب التسويق الرقمي دورًا محوريًا في مساعدة العلامات التجارية على التواصل مع جمهورها، وبناء الثقة، وتحقيق نمو قابل للقياس.',
      'في أوتوين، نقدم خدمات تسويق رقمي قائمة على البيانات ومصممة لتتوافق مع أهداف عملك. بدءًا من إدارة وسائل التواصل الاجتماعي وإنشاء المحتوى، وصولًا إلى الاستراتيجيات الموجهة نحو الأداء، نساعد العلامات التجارية على تجاوز مرحلة الظهور والوصول إلى تفاعل ونتائج حقيقية.',
      'يجمع نهجنا بين الإبداع والتحليلات، بما يضمن تحسين كل حملة لتحقيق التأثير والوصول والتحويلات.',
      'هل تبحث عن تنمية علامتك التجارية رقميًا؟',
      'تعاون مع أوتوين للحصول على حلول تسويق رقمي استراتيجية.',
    ],
  },
  'branding-identity': {
    title: 'العلامة التجارية والهوية البصرية: بناء علامات تجارية تدوم',
    summary:
      'العلامة التجارية القوية أكبر من مجرد شعار؛ فهي الطريقة التي يرى بها جمهورك نشاطك التجاري ويثق به ويتواصل معه.',
    paragraphs: [
      'العلامة التجارية القوية أكبر من مجرد شعار؛ فهي الطريقة التي يرى بها جمهورك نشاطك التجاري ويثق به ويتواصل معه. يساهم بناء العلامة التجارية الفعال في تحقيق الوضوح والاتساق وإنشاء رابط عاطفي عبر جميع نقاط التواصل.',
      'تساعد أوتوين العلامات التجارية على تحديد هويتها من خلال استراتيجيات وهوية بصرية متكاملة تعكس المصداقية والاحترافية. بدءًا من تصميم الشعار ووصولًا إلى أدلة الهوية الشاملة، نضمن أن تتحدث علامتك التجارية بصوت واحد واضح وواثق.',
      'سواء كنت تطلق علامة تجارية جديدة أو تجدّد علامة قائمة، فإن حلول بناء العلامة التجارية لدينا مصممة للنمو والصمود أمام اختبار الزمن.',
      'هل أنت مستعد لبناء هوية بصرية قوية؟',
      'دع أوتوين تصوغ قصة علامتك التجارية.',
    ],
  },
  'media-production': {
    title: 'إنتاج إعلامي يحوّل الأفكار إلى محتوى مؤثر',
    summary:
      'يعد محتوى الفيديو من أقوى الأدوات في التسويق الحديث. فالإنتاج الإعلامي عالي الجودة يعزز سرد القصص ويرفع من تذكر العلامة التجارية.',
    paragraphs: [
      'يعد محتوى الفيديو من أقوى الأدوات في التسويق الحديث. فالإنتاج الإعلامي عالي الجودة يعزز سرد القصص، ويزيد التفاعل، ويرفع من تذكر العلامة التجارية عبر المنصات الرقمية.',
      'في أوتوين، ننتج فيديوهات مؤثرة بصريًا ورسومًا متحركة مصممة لوسائل التواصل الاجتماعي والإعلانات والحملات الخاصة بالعلامات التجارية. تركز عملية الإنتاج لدينا على الوضوح والإبداع والأداء لضمان أن يخدم كل محتوى هدفًا استراتيجيًا.',
      'من المقاطع القصيرة إلى الفيديوهات الترويجية، نحول أفكارك إلى واقع بدقة وإبداع.',
      'حوّل أفكارك إلى صور مرئية قوية.',
      'اكتشف خدمات الإنتاج الإعلامي من أوتوين.',
    ],
  },
  'printing-collateral': {
    title: 'الطباعة والمواد التسويقية التي تعزز حضور العلامة التجارية',
    summary:
      'حتى في العالم الرقمي، تظل المواد المطبوعة جزءًا أساسيًا من التواصل مع الجمهور وتترك انطباعًا دائمًا.',
    paragraphs: [
      'حتى في العالم الرقمي، تظل المواد المطبوعة جزءًا أساسيًا من التواصل مع الجمهور. فالمواد التسويقية المصممة بعناية تعزز المصداقية وتترك انطباعًا دائمًا.',
      'تقدم أوتوين حلولًا احترافية للطباعة والمواد التسويقية، بما في ذلك بطاقات العمل والكتيبات والقوائم والمواد المؤسسية. يتوافق كل تصميم مع هوية علامتك التجارية لضمان الاتساق عبر نقاط التواصل الرقمية والمادية.',
      'يضمن اهتمامنا بالتفاصيل أن تعكس موادك المطبوعة جودة علامتك التجارية واحترافيتها.',
      'طوّر حضور علامتك التجارية خارج الإنترنت.',
      'اكتشف حلول الطباعة والمواد التسويقية من أوتوين.',
    ],
  },
  'website-development': {
    title: 'تطوير مواقع يجمع بين التصميم والأداء والاستراتيجية',
    summary:
      'غالبًا ما يكون موقعك الإلكتروني أول تفاعل للعملاء مع علامتك التجارية. الموقع عالي الأداء يبني الثقة ويدعم النمو.',
    paragraphs: [
      'غالبًا ما يكون موقعك الإلكتروني أول تفاعل للعملاء مع علامتك التجارية. فالموقع المصمم جيدًا وعالي الأداء يبني الثقة، ويحسن تجربة المستخدم، ويدعم نمو الأعمال.',
      'تطوّر أوتوين مواقع حديثة ومتجاوبة توازن بين الجماليات والوظائف. ينصب تركيزنا على تصميم تجربة وواجهة المستخدم لضمان تنقل سلس وأداء سريع وتخطيطات موجهة نحو التحويل.',
      'سواء كنت بحاجة إلى موقع مؤسسي أو منصة تجارة إلكترونية، نبني تجارب رقمية تعمل كأدوات قوية لنمو الأعمال.',
      'أنشئ موقعًا يعمل من أجل نشاطك التجاري.',
      'ابدأ مشروع موقعك الإلكتروني مع أوتوين اليوم.',
    ],
  },
  'events-exhibitions': {
    title: 'فعاليات ومعارض تخلق تجارب لا تُنسى للعلامات التجارية',
    summary:
      'توفر الفعاليات والمعارض فرصًا فريدة للتواصل مع الجمهور في بيئات واقعية مؤثرة.',
    paragraphs: [
      'توفر الفعاليات والمعارض فرصًا فريدة للتواصل مع الجمهور في بيئات واقعية مؤثرة. يجمع بناء العلامة التجارية الناجح للفعاليات بين الإبداع والوضوح والتخطيط الاستراتيجي.',
      'تصمم أوتوين وتنفذ تجارب تنشيطية مؤثرة للعلامات التجارية، ومواد بصرية للمعارض، ومواد تسويقية ميدانية تلفت الانتباه وترفع حضور العلامة التجارية. بدءًا من الفكرة وحتى التنفيذ، نضمن أن يعكس كل تفصيل هوية علامتك التجارية.',
      'تساعد حلولنا للفعاليات العلامات التجارية على التميز والتفاعل مع الجمهور وخلق انطباعات تدوم.',
      'هل تخطط لفعاليتك أو معرضك القادم؟',
      'دع أوتوين تضف الحياة إلى علامتك التجارية.',
    ],
  },
};

function readEnvFile(filePath) {
  return Object.fromEntries(
    fs
      .readFileSync(filePath, 'utf8')
      .split(/\r?\n/)
      .filter((line) => line.trim() && !line.trim().startsWith('#') && line.includes('='))
      .map((line) => {
        const separator = line.indexOf('=');
        const key = line.slice(0, separator).trim();
        const value = line.slice(separator + 1).trim().replace(/^['"]|['"]$/g, '');
        return [key, value];
      }),
  );
}

function loadMockBlogs(filePath) {
  const source = fs
    .readFileSync(filePath, 'utf8')
    .replace(/^export\s+const\s+/gm, 'const ')
    .replace(/^export\s+default\s+blogPosts;?\s*$/gm, '');
  const context = {};
  vm.runInNewContext(`${source}\nglobalThis.__blogPosts = blogPosts;`, context, {
    filename: filePath,
  });
  return context.__blogPosts;
}

function decodeHtmlEntities(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function htmlToParagraphs(html) {
  return [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((match) =>
    decodeHtmlEntities(match[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()),
  );
}

function portableTextBlocks(paragraphs, prefix) {
  return paragraphs.map((text, index) => ({
    _key: `${prefix}-${index}`,
    _type: 'block',
    children: [{ _key: `${prefix}-${index}-span`, _type: 'span', marks: [], text }],
    markDefs: [],
    style: 'normal',
  }));
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function publishedId(ids) {
  return ids.find((id) => !id.startsWith('drafts.')) || null;
}

async function findPublishedId(client, type, slug) {
  const ids = await client.fetch(`*[_type == $type && slug.current == $slug]._id`, { type, slug });
  return publishedId(ids);
}

async function upsertDocument(client, id, type, fields) {
  const existing = await client.fetch('*[_id == $id][0]._id', { id });
  if (existing) {
    await client.patch(existing).set(fields).commit();
    return existing;
  }
  await client.create({ _id: id, _type: type, ...fields });
  return id;
}

async function ensureAuthor(client) {
  const slug = 'outwin-team';
  const existingId = await findPublishedId(client, 'author', slug);
  const fields = {
    name: { _type: 'localizedString', en: 'Outwin Team', ar: 'فريق أوتوين' },
    slug: { _type: 'slug', current: slug },
    bio: {
      _type: 'localizedBlockContent',
      en: portableTextBlocks(['The Outwin Team creates strategic digital experiences that help brands grow.'], 'author-en'),
      ar: portableTextBlocks(['يقدم فريق أوتوين تجارب رقمية استراتيجية تساعد العلامات التجارية على النمو.'], 'author-ar'),
    },
  };
  return upsertDocument(client, existingId || `author-${slug}`, 'author', fields);
}

async function ensureCategory(client, category) {
  const slug = slugify(category);
  const existingId = await findPublishedId(client, 'category', slug);
  const fields = {
    title: {
      _type: 'localizedString',
      en: category,
      ar: categoryTranslations[category] || category,
    },
    slug: { _type: 'slug', current: slug },
  };
  return upsertDocument(client, existingId || `blog-category-${slug}`, 'category', fields);
}

async function ensureImageAsset(client, imageFileName) {
  const existing = await client.fetch(
    '*[_type == "sanity.imageAsset" && originalFilename == $imageFileName][0]._id',
    { imageFileName },
  );
  if (existing) return existing;

  const imagePath = path.join(sourceImagesPath, imageFileName);
  if (!fs.existsSync(imagePath)) {
    throw new Error(`Missing blog image: ${imagePath}`);
  }

  const asset = await client.assets.upload('image', fs.createReadStream(imagePath), {
    filename: imageFileName,
  });
  return asset._id;
}

function createSanityClient(env) {
  return createClient({
    projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: env.NEXT_PUBLIC_SANITY_DATASET,
    apiVersion: '2024-01-01',
    useCdn: false,
    token: env.SANITY_API_TOKEN,
  });
}

function validateMigrationInputs(env) {
  if (!fs.existsSync(sourceDataPath)) {
    throw new Error(`Blog mock data was not found at ${sourceDataPath}`);
  }
  if (!env.NEXT_PUBLIC_SANITY_PROJECT_ID || !env.NEXT_PUBLIC_SANITY_DATASET || !env.SANITY_API_TOKEN) {
    throw new Error('NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET, and SANITY_API_TOKEN are required.');
  }
}

function getEnglishParagraphs(post, translation) {
  const englishParagraphs = htmlToParagraphs(post.fullContent);
  if (englishParagraphs.length !== translation.paragraphs.length) {
    throw new Error(`Paragraph count mismatch for ${post.slug}: ${englishParagraphs.length} EN / ${translation.paragraphs.length} AR`);
  }
  return englishParagraphs;
}

function buildPostBody(slug, englishParagraphs, arabicParagraphs) {
  return {
    _type: 'localizedBlockContent',
    en: portableTextBlocks(englishParagraphs, `${slug}-en`),
    ar: portableTextBlocks(arabicParagraphs, `${slug}-ar`),
  };
}

function buildPostFields({ post, translation, authorId, categoryId, imageId }) {
  const englishParagraphs = getEnglishParagraphs(post, translation);
  return {
    title: { _type: 'localizedString', en: post.title, ar: translation.title },
    slug: { _type: 'slug', current: post.slug },
    author: { _type: 'reference', _ref: authorId },
    mainImage: { _type: 'image', asset: { _type: 'reference', _ref: imageId } },
    categories: [{ _key: `category-${post.slug}`, _type: 'reference', _ref: categoryId }],
    publishedAt: '2026-01-01T00:00:00.000Z',
    featured: Boolean(post.featured),
    readingTime: Number.parseInt(post.readTime, 10) || 1,
    excerpt: { _type: 'localizedText', en: post.summary, ar: translation.summary },
    body: buildPostBody(post.slug, englishParagraphs, translation.paragraphs),
  };
}

async function importBlogPost(client, post, authorId) {
  const translation = blogTranslations[post.slug];
  if (!translation) throw new Error(`Missing Arabic translation for ${post.slug}`);

  const categoryId = await ensureCategory(client, post.category);
  const imageId = await ensureImageAsset(client, path.basename(post.image));
  const existingId = await findPublishedId(client, 'post', post.slug);
  const postId = existingId || `blog-${post.slug}`;
  await upsertDocument(client, postId, 'post', buildPostFields({ post, translation, authorId, categoryId, imageId }));
  console.log(`Blog ready: ${post.slug} (${postId})`);
}

async function importBlogPosts(client, blogPosts, authorId) {
  for (const post of blogPosts) await importBlogPost(client, post, authorId);
}

async function main() {
  const env = readEnvFile(envPath);
  validateMigrationInputs(env);
  const client = createSanityClient(env);
  const authorId = await ensureAuthor(client);
  console.log(`Author ready: ${authorId}`);
  await importBlogPosts(client, loadMockBlogs(sourceDataPath), authorId);

  console.log(`Imported blog posts into ${env.NEXT_PUBLIC_SANITY_PROJECT_ID}/${env.NEXT_PUBLIC_SANITY_DATASET}.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
