import type { ReadingArticle } from "../types";

export const readingArticles: ReadingArticle[] = [
  {
    id: "quiet-consistency",
    title: "The Quiet Power of Consistency",
    description:
      "Why small repeated actions can reshape both skill and identity.",
    level: "B2",
    category: "Mindset",
    readMinutes: 4,
    words: ["substantial", "deliberate", "momentum"],
    paragraphs: [
      {
        english:
          "We often imagine that change arrives in a flash—a dramatic decision, a sudden burst of inspiration. Yet most meaningful progress is {{substantial}} because it is built through small, repeated actions: a page read at night, a sentence repeated on the way to class.",
        chinese:
          "我们常以为改变会在一瞬间发生：一个戏剧性的决定，或一次突然的灵感迸发。然而，大多数有意义的进步是相当可观的，因为它由微小、重复的行动累积而成：深夜里翻过的一页书，去上课路上反复念过的一句话。",
      },
      {
        english:
          "Research on habit formation suggests that {{deliberate}} practice, repeated in small doses, reshapes both skill and identity. Twenty minutes of focused reading each day may seem small beside a grand study plan, but twenty minutes multiplied by a year becomes more than one hundred hours of attention.",
        chinese:
          "关于习惯形成的研究表明，少量而反复的刻意练习会同时重塑技能与身份认同。每天二十分钟专注阅读，在宏大的学习计划旁或许显得微不足道，但二十分钟乘以一年，就成了一百多个小时的注意力。",
      },
      {
        english:
          "The secret is not intensity; it is {{momentum}}. Once a habit begins to move, it carries you through the days when motivation is thin. You no longer rely on feeling ready. You simply show up.",
        chinese:
          "秘诀不在于强度，而在于势头。一旦习惯开始运转，它会在动力稀薄的日子里带着你前进。你不再依赖“感觉自己准备好了”，你只是如约出现。",
      },
    ],
    questions: [
      {
        id: "q1",
        question: "What is the main idea of the article?",
        options: [
          "Dramatic decisions are the best way to change.",
          "Small repeated actions create meaningful progress.",
          "A grand study plan is more important than daily practice.",
        ],
        correctIndex: 1,
        explanation:
          "The article contrasts sudden inspiration with small, repeated actions that accumulate over time.",
      },
      {
        id: "q2",
        question: "What carries you through days when motivation is low?",
        options: [
          "A sudden burst of inspiration.",
          "Waiting until you feel ready.",
          "The momentum of an established habit.",
        ],
        correctIndex: 2,
        explanation:
          "The third paragraph says momentum carries you when motivation is thin.",
      },
    ],
  },
  {
    id: "reading-slowly",
    title: "Reading Slowly in a Fast World",
    description:
      "What patient reading reveals that speed and skimming often hide.",
    level: "B2",
    category: "Learning",
    readMinutes: 4,
    words: ["nuance", "attentive", "perspective"],
    paragraphs: [
      {
        english:
          "Speed is often treated as a virtue in reading. We skim headlines, jump between tabs, and feel productive because we have covered more text. Yet speed can hide the most important layer of meaning: {{nuance}}.",
        chinese:
          "在阅读中，速度常被当作一种美德。我们扫过标题，在不同标签页之间跳跃，并因为读完了更多文字而觉得自己很高效。然而，速度可能掩盖意义中最重要的层次：细微差别。",
      },
      {
        english:
          "An {{attentive}} reader pauses when a sentence feels slightly unfamiliar. Rather than translating every word, they ask how the sentence is doing its work—what it emphasizes, what it leaves unsaid, and how it connects to the paragraph before it.",
        chinese:
          "专注的读者会在某个句子略显陌生时停下来。他们不会逐字翻译，而会追问这个句子是如何运作的：它强调了什么，省略了什么，又如何与上一段相连。",
      },
      {
        english:
          "Reading slowly is not a rejection of efficiency. It is a way of giving attention to what matters. Over time, this patient habit changes not only how we read, but also the {{perspective}} from which we understand a text.",
        chinese:
          "慢读并不是拒绝效率，而是把注意力交给真正重要的东西。久而久之，这种耐心的习惯不仅改变我们阅读的方式，也改变我们理解文本的视角。",
      },
    ],
    questions: [
      {
        id: "q1",
        question: "According to the article, what can speed hide?",
        options: [
          "The length of a paragraph.",
          "The nuance of meaning.",
          "The number of unfamiliar words.",
        ],
        correctIndex: 1,
        explanation:
          "The first paragraph says speed can hide nuance, the most important layer of meaning.",
      },
      {
        id: "q2",
        question: "What does an attentive reader do?",
        options: [
          "Translate every single word.",
          "Read as many articles as possible.",
          "Pause and ask how a sentence does its work.",
        ],
        correctIndex: 2,
        explanation:
          "The second paragraph describes an attentive reader pausing to examine how a sentence works.",
      },
    ],
  },
  {
    id: "better-questions",
    title: "How Researchers Ask Better Questions",
    description:
      "A short look at evidence, hypotheses, and the courage to stay uncertain.",
    level: "C1",
    category: "Academic",
    readMinutes: 5,
    words: ["empirical", "hypothesis", "rigorous", "ambiguous", "pragmatic"],
    paragraphs: [
      {
        english:
          "A good research question is rarely born in a single moment of insight. It usually begins with an {{empirical}} observation: something in the world that does not quite fit our current explanation.",
        chinese:
          "一个好的研究问题很少诞生于某个瞬间的顿悟。它通常始于一个经验观察：现实世界中有某件事，与现有解释并不完全吻合。",
      },
      {
        english:
          "From there, researchers form a {{hypothesis}} and design a {{rigorous}} test. The aim is not to prove that they are right, but to discover where their ideas are weak. A question that cannot be challenged is not a useful scientific question.",
        chinese:
          "由此，研究者提出假设，并设计严谨的检验。目的不是证明自己正确，而是发现自己的想法在哪里薄弱。一个无法被挑战的问题，并不是有用的科学问题。",
      },
      {
        english:
          "Researchers must also learn to tolerate {{ambiguous}} evidence. When results do not clearly support one interpretation, the temptation is to simplify them. A more {{pragmatic}} response is to describe the uncertainty honestly and design a better follow-up study.",
        chinese:
          "研究者还必须学会容忍模棱两可的证据。当结果无法清楚支持某一种解释时，人们很容易把它简单化。更务实的回应，是诚实描述不确定性，并设计更好的后续研究。",
      },
    ],
    questions: [
      {
        id: "q1",
        question: "What is the purpose of a rigorous test?",
        options: [
          "To prove that the researcher is always right.",
          "To discover where the researcher's ideas are weak.",
          "To avoid collecting ambiguous evidence.",
        ],
        correctIndex: 1,
        explanation:
          "The second paragraph says the aim is to discover where ideas are weak, not merely to prove them right.",
      },
      {
        id: "q2",
        question: "What is a pragmatic response to ambiguous evidence?",
        options: [
          "Simplify the results immediately.",
          "Ignore the uncertainty.",
          "Describe the uncertainty honestly and design a follow-up study.",
        ],
        correctIndex: 2,
        explanation:
          "The final sentence recommends honest description of uncertainty and a better follow-up study.",
      },
    ],
  },
];

export function getReadingArticle(
  articleId: string,
): ReadingArticle | undefined {
  return readingArticles.find((article) => article.id === articleId);
}
