// "Learn to spot a scam" (a note on the feedback form, 21 Dec: "I suggest educational method to help elderly people understand").
// One made up text and four clues in it, one at a time, in big plain words. Every `mark` is copied from the text, and a test
// checks that the Elf's own brain stamps this text NAUGHTY, so the lesson can never teach something the app disagrees with.
export const LESSON_TEXT = "Hi Mum, I dropped my phone. This is my new number. I need $450 for rent today. Please don't ring my old number.";

export const LESSON: { mark: string; title: string; why: string; do: string }[] = [
  { mark: "This is my new number", title: "A new number", why: "Anyone can say they are your child. A new number is how this scam starts.", do: "Do not save the number yet." },
  { mark: "I need $450", title: "It asks for money", why: "The story is only there to get to this part.", do: "Never send money because of a text." },
  { mark: "today", title: "It is in a hurry", why: "Rushing you stops you thinking.", do: "Take your time. A real problem can wait ten minutes." },
  { mark: "don't ring my old number", title: "It stops you checking", why: "One call to the old number would end the trick. They know that.", do: "Ring the old number anyway." },
];

export const LESSON_RULE = "Stop. Ring them on the number you already have.";
