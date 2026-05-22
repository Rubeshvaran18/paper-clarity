export type Paper = {
  id: string;
  title: string;
  authors: string[];
  year: number;
  journal: string;
  tags: string[];
  status: "processed" | "processing" | "queued";
  progress: number;
  uploadedAt: string;
  pages: number;
  citations: number;
  abstract: string;
  summary: string;
  keyTakeaways: string[];
  methodology: string;
  results: string;
  conclusion: string;
  keywords: string[];
  color: string;
};

export const papers: Paper[] = [
  {
    id: "attention-is-all-you-need",
    title: "Attention Is All You Need",
    authors: ["Ashish Vaswani", "Noam Shazeer", "Niki Parmar", "+5"],
    year: 2017,
    journal: "NeurIPS",
    tags: ["Transformers", "NLP", "Deep Learning"],
    status: "processed",
    progress: 100,
    uploadedAt: "2 hours ago",
    pages: 15,
    citations: 112430,
    abstract:
      "We propose a new simple network architecture, the Transformer, based solely on attention mechanisms, dispensing with recurrence and convolutions entirely.",
    summary:
      "The Transformer architecture replaces recurrent layers with self-attention, enabling massive parallelization and superior translation quality with significantly less training time.",
    keyTakeaways: [
      "Self-attention replaces RNN/CNN for sequence modeling",
      "Multi-head attention captures diverse relationships",
      "Positional encodings inject sequence order",
      "Trains 4× faster than prior SOTA models",
    ],
    methodology:
      "Encoder-decoder stack with 6 layers each. Each layer contains multi-head self-attention and position-wise feed-forward networks with residual connections.",
    results:
      "Achieved 28.4 BLEU on WMT 2014 English-to-German, improving over previous best by 2.0 BLEU. Training took 3.5 days on 8 GPUs.",
    conclusion:
      "Attention-based architectures are a viable, superior alternative to recurrence for sequence transduction tasks.",
    keywords: ["self-attention", "transformer", "encoder-decoder", "BLEU"],
    color: "from-blue-500 to-indigo-600",
  },
  {
    id: "bert",
    title: "BERT: Pre-training of Deep Bidirectional Transformers",
    authors: ["Jacob Devlin", "Ming-Wei Chang", "Kenton Lee"],
    year: 2018,
    journal: "NAACL",
    tags: ["BERT", "Pre-training", "NLP"],
    status: "processed",
    progress: 100,
    uploadedAt: "Yesterday",
    pages: 16,
    citations: 85120,
    abstract:
      "We introduce BERT, a new language representation model designed to pre-train deep bidirectional representations from unlabeled text.",
    summary:
      "BERT uses masked language modeling and next sentence prediction to learn rich bidirectional context, achieving state-of-the-art on 11 NLP tasks.",
    keyTakeaways: [
      "Bidirectional context via masked LM",
      "Two-stage: pre-train then fine-tune",
      "Single architecture for many tasks",
    ],
    methodology: "Pre-trained on BooksCorpus + Wikipedia (3.3B words) using MLM and NSP objectives.",
    results: "Pushed GLUE to 80.5%, SQuAD v1.1 to 93.2 F1.",
    conclusion: "Deep bidirectional pre-training is critical for language understanding.",
    keywords: ["BERT", "MLM", "pre-training", "fine-tuning"],
    color: "from-violet-500 to-purple-600",
  },
  {
    id: "diffusion-models",
    title: "Denoising Diffusion Probabilistic Models",
    authors: ["Jonathan Ho", "Ajay Jain", "Pieter Abbeel"],
    year: 2020,
    journal: "NeurIPS",
    tags: ["Diffusion", "Generative", "Vision"],
    status: "processing",
    progress: 64,
    uploadedAt: "10 min ago",
    pages: 25,
    citations: 19840,
    abstract:
      "We present high quality image synthesis results using diffusion probabilistic models, a class of latent variable models.",
    summary:
      "DDPMs progressively denoise Gaussian noise into coherent images via a learned reverse Markov chain.",
    keyTakeaways: ["Forward diffusion adds noise", "Reverse process learns denoising", "Achieves SOTA image generation"],
    methodology: "Variational bound optimized with reweighted simplified objective.",
    results: "9.46 FID on unconditional CIFAR-10.",
    conclusion: "Diffusion models rival GANs for high-fidelity generation.",
    keywords: ["diffusion", "generative", "DDPM"],
    color: "from-cyan-500 to-blue-600",
  },
  {
    id: "alphafold",
    title: "Highly Accurate Protein Structure Prediction with AlphaFold",
    authors: ["John Jumper", "Richard Evans", "Alexander Pritzel"],
    year: 2021,
    journal: "Nature",
    tags: ["Biology", "Protein", "AI"],
    status: "processed",
    progress: 100,
    uploadedAt: "3 days ago",
    pages: 30,
    citations: 24500,
    abstract:
      "AlphaFold provides protein structure predictions at near-experimental accuracy for the majority of cases.",
    summary:
      "An end-to-end neural network predicts 3D protein structures from amino acid sequences using evolutionary and geometric priors.",
    keyTakeaways: [
      "Evoformer + structure module",
      "Median accuracy 0.96 Å RMSD",
      "Solves 50-year protein folding problem",
    ],
    methodology: "Combines MSA features, pair representations, and equivariant attention.",
    results: "GDT score of 92.4 on CASP14.",
    conclusion: "Computational biology has entered a new era.",
    keywords: ["protein", "alphafold", "structure"],
    color: "from-emerald-500 to-teal-600",
  },
  {
    id: "clip",
    title: "Learning Transferable Visual Models From Natural Language Supervision",
    authors: ["Alec Radford", "Jong Wook Kim", "Chris Hallacy"],
    year: 2021,
    journal: "ICML",
    tags: ["CLIP", "Multimodal", "Vision"],
    status: "queued",
    progress: 0,
    uploadedAt: "Just now",
    pages: 48,
    citations: 16200,
    abstract:
      "We demonstrate that the simple pre-training task of predicting which caption goes with which image is efficient and scalable.",
    summary: "CLIP jointly trains image and text encoders to enable zero-shot transfer across tasks.",
    keyTakeaways: ["Contrastive image-text training", "Zero-shot classification", "400M image-text pairs"],
    methodology: "Contrastive loss between image and text embeddings.",
    results: "Matches ResNet-50 zero-shot on ImageNet.",
    conclusion: "Natural language supervision unlocks general-purpose vision models.",
    keywords: ["CLIP", "multimodal", "contrastive"],
    color: "from-pink-500 to-rose-600",
  },
  {
    id: "gpt3",
    title: "Language Models are Few-Shot Learners",
    authors: ["Tom B. Brown", "Benjamin Mann", "Nick Ryder"],
    year: 2020,
    journal: "NeurIPS",
    tags: ["GPT", "Few-Shot", "NLP"],
    status: "processed",
    progress: 100,
    uploadedAt: "1 week ago",
    pages: 75,
    citations: 41230,
    abstract: "We show that scaling up language models greatly improves task-agnostic, few-shot performance.",
    summary: "GPT-3 with 175B parameters demonstrates strong in-context learning without gradient updates.",
    keyTakeaways: ["175B parameters", "In-context learning", "Few-shot prompting"],
    methodology: "Autoregressive transformer trained on 300B tokens.",
    results: "Competitive with fine-tuned baselines using only prompts.",
    conclusion: "Scale enables emergent capabilities.",
    keywords: ["GPT", "scaling", "in-context"],
    color: "from-amber-500 to-orange-600",
  },
];

export const studyStats = [
  { name: "Mon", papers: 2, insights: 8 },
  { name: "Tue", papers: 4, insights: 14 },
  { name: "Wed", papers: 3, insights: 11 },
  { name: "Thu", papers: 6, insights: 22 },
  { name: "Fri", papers: 5, insights: 18 },
  { name: "Sat", papers: 8, insights: 31 },
  { name: "Sun", papers: 7, insights: 27 },
];

export const insightBreakdown = [
  { name: "Flowcharts", value: 34, color: "hsl(217 91% 60%)" },
  { name: "Mind Maps", value: 28, color: "hsl(250 80% 65%)" },
  { name: "Diagrams", value: 22, color: "hsl(200 85% 55%)" },
  { name: "Timelines", value: 16, color: "hsl(280 70% 60%)" },
];

export const chatPrompts = [
  "Explain in simple terms",
  "Generate viva questions",
  "Summarize methodology",
  "Compare with related work",
  "What are the limitations?",
  "Create flashcards from this",
];

export const visualTypes = [
  { type: "Flowchart", count: 124, gradient: "from-blue-500 to-cyan-500", icon: "GitBranch" },
  { type: "Mind Map", count: 86, gradient: "from-violet-500 to-purple-500", icon: "Network" },
  { type: "Timeline", count: 52, gradient: "from-emerald-500 to-teal-500", icon: "Clock" },
  { type: "Architecture", count: 73, gradient: "from-amber-500 to-orange-500", icon: "Layers" },
  { type: "Comparison", count: 41, gradient: "from-pink-500 to-rose-500", icon: "Columns3" },
  { type: "Infographic", count: 38, gradient: "from-indigo-500 to-blue-500", icon: "PieChart" },
];