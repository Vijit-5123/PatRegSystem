export enum QuestionType {
  Text = 1,
  Number = 2,
  Date = 3,
  Radio = 4,
  Checkbox = 5,
  Dropdown = 6
}

export interface QuestionResponseDto {
  id: number;
  templateId: number;
  questionText: string;
  questionType: QuestionType;
  isRequired: boolean;
  displayOrder: number;
  optionsJson?: string;
}

export interface CreateQuestionDto {
  templateId: number;
  questionText: string;
  questionType: QuestionType;
  isRequired: boolean;
  displayOrder: number;
  optionsJson?: string;
}

export interface ResponseDto {
  questionId: number;
  answerValue: string;
}
