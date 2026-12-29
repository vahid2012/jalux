type QuestionShape = {
  q?: unknown;
  question?: unknown;
  options?: unknown;
  a?: unknown;
  answer?: unknown;
  why?: unknown;
  explanation?: unknown;
};

function validateQuestion(label: string, index: number, question: QuestionShape): void {
  const prompt = question.q ?? question.question;
  const options = question.options;
  const answer = question.a ?? question.answer;
  const explanation = question.why ?? question.explanation;

  if (typeof prompt !== "string" || !prompt.trim()) {
    throw new Error(`آزمون «${label}»: متن سؤال شماره ${index + 1} خالی است.`);
  }
  if (!Array.isArray(options) || options.length !== 4 || options.some((option) => typeof option !== "string" || !option.trim())) {
    throw new Error(`آزمون «${label}»: سؤال شماره ${index + 1} باید دقیقاً چهار گزینه معتبر داشته باشد.`);
  }
  if (!Number.isInteger(answer) || (answer as number) < 0 || (answer as number) > 3) {
    throw new Error(`آزمون «${label}»: پاسخ صحیح سؤال شماره ${index + 1} معتبر نیست.`);
  }
  if (typeof explanation !== "string" || !explanation.trim()) {
    throw new Error(`آزمون «${label}»: توضیح پاسخ سؤال شماره ${index + 1} خالی است.`);
  }
}

export function assertExamQuestions<T extends QuestionShape>(
  label: string,
  questions: readonly T[],
  expectedCount = 20,
): readonly T[] {
  if (!Array.isArray(questions) || questions.length !== expectedCount) {
    throw new Error(`آزمون «${label}» باید دقیقاً ${expectedCount} سؤال داشته باشد.`);
  }
  questions.forEach((question, index) => validateQuestion(label, index, question));
  return questions;
}

type ChapterQuestion = readonly [string, readonly string[], number, string];
type ChapterSet = readonly [string, string, readonly ChapterQuestion[]];

export function assertChapterQuestionSets(
  subject: string,
  chapters: readonly ChapterSet[],
  expectedChapters: number,
): readonly ChapterSet[] {
  if (!Array.isArray(chapters) || chapters.length !== expectedChapters) {
    throw new Error(`مجموعه آزمون «${subject}» باید ${expectedChapters} فصل داشته باشد.`);
  }

  chapters.forEach(([chapterTitle, , questions], chapterIndex) => {
    if (!Array.isArray(questions) || questions.length !== 5) {
      throw new Error(`آزمون فصل ${chapterIndex + 1} «${subject}» باید دقیقاً ۵ سؤال داشته باشد.`);
    }
    questions.forEach(([prompt, options, answer, explanation], questionIndex) => {
      validateQuestion(subject + " / " + chapterTitle, questionIndex, {
        question: prompt,
        options,
        answer,
        explanation,
      });
    });
  });

  return chapters;
}
