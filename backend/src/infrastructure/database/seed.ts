import "reflect-metadata";

import { NestFactory } from "@nestjs/core";

import { getModelToken } from "@nestjs/mongoose";

import type { Model } from "mongoose";

import { AppModule } from "../../app.module";

import { BootstrapDefaultLearnerUseCase } from "../../application/use-cases/learners/bootstrap-default-learner.use-case";

import {
  CategoryDocumentModel,
  CollectionDocumentModel,
  ExerciseDocumentModel,
} from "./content/content.schema";

const categories = [
  { _id: "pronouns", studyLanguage: "de", name: "Pronomes", slug: "pronouns" },
  {
    _id: "nominative",
    studyLanguage: "de",
    name: "Nominativo",
    slug: "nominative",
  },
  {
    _id: "accusative",
    studyLanguage: "de",
    name: "Acusativo",
    slug: "accusative",
  },
];
const prompts = [
  [
    "___ bin hier.",
    "ich",
    "Eu estou aqui.",
    "ich é o pronome da primeira pessoa do singular.",
  ],
  [
    "___ bist hier.",
    "du",
    "Tu estás aqui.",
    "du é a forma informal da segunda pessoa do singular.",
  ],
  [
    "___ ist hier.",
    "er",
    "Ele está aqui.",
    "er substitui um substantivo masculino no nominativo.",
  ],
  [
    "___ ist hier.",
    "sie",
    "Ela está aqui.",
    "sie substitui um substantivo feminino no nominativo.",
  ],
  [
    "___ ist hier.",
    "es",
    "Isso está aqui.",
    "es substitui um substantivo neutro no nominativo.",
  ],
  [
    "___ sind hier.",
    "wir",
    "Nós estamos aqui.",
    "wir é o pronome da primeira pessoa do plural.",
  ],
  [
    "___ seid hier.",
    "ihr",
    "Vocês estão aqui.",
    "ihr é a forma informal da segunda pessoa do plural.",
  ],
  [
    "___ sind hier.",
    "sie",
    "Eles estão aqui.",
    "sie também representa a terceira pessoa do plural.",
  ],
  ["Er sieht ___.", "mich", "Ele me vê.", "mich é a forma acusativa de ich."],
  ["Ich sehe ___.", "dich", "Eu te vejo.", "dich é a forma acusativa de du."],
  [
    "Ich sehe ___.",
    "ihn",
    "Eu o vejo.",
    "ihn é a forma masculina da terceira pessoa no acusativo.",
  ],
  ["Sie sieht ___.", "uns", "Ela nos vê.", "uns é a forma acusativa de wir."],
] as const;

async function seed(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: false,
  });

  try {
    await app.get(BootstrapDefaultLearnerUseCase).execute();
    const collections = app.get<Model<CollectionDocumentModel>>(
      getModelToken(CollectionDocumentModel.name),
    );
    const categoryModel = app.get<Model<CategoryDocumentModel>>(
      getModelToken(CategoryDocumentModel.name),
    );
    const exercises = app.get<Model<ExerciseDocumentModel>>(
      getModelToken(ExerciseDocumentModel.name),
    );
    await collections.updateOne(
      { _id: "de-pronouns" },
      {
        $set: {
          studyLanguage: "de",
          name: "Pronomes alemães",
          description: "Pronomes pessoais e seus casos.",
          status: "published",
        },
      },
      { upsert: true },
    );

    for (const category of categories) {
      await categoryModel.updateOne(
        { _id: category._id },
        { $set: category },
        { upsert: true },
      );
    }

    for (const [
      index,
      [prompt, answer, translation, explanation],
    ] of prompts.entries()) {
      const accusative = index >= 8;
      const value = {
        studyLanguage: "de",
        collectionId: "de-pronouns",
        categoryIds: ["pronouns", accusative ? "accusative" : "nominative"],
        type: "fill_in_blank",
        level: accusative ? 2 : 1,
        status: "published",
        content: {
          prompt: { kind: "text", text: prompt, blankCount: 1 },
          answer: { canonical: answer, comparison: "case_insensitive_trimmed" },
          translation,
          explanation,
          hints: [],
        },
      };
      await exercises.updateOne(
        { _id: `de-pronouns-${String(index + 1).padStart(3, "0")}` },
        { $set: value },
        { upsert: true },
      );
    }
  } finally {
    await app.close();
  }
}

void seed();
