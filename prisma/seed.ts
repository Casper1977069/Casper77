import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const reviews = [
  {
    customerName: "Marcy T.",
    rating: 5,
    serviceType: "residential",
    comment:
      "Kwik n Klean has cleaned my house every other week for a year. Always on time and the kitchen sparkles.",
  },
  {
    customerName: "Ruiz Construction",
    rating: 5,
    serviceType: "post_construction",
    comment:
      "They handled the drywall dust on a full remodel and the walkthrough passed the first time.",
  },
  {
    customerName: "Dee W.",
    rating: 4,
    serviceType: "move",
    comment:
      "Move out clean got my full deposit back. Would have liked an earlier start time.",
  },
];

async function main() {
  for (const review of reviews) {
    const existing = await prisma.review.findFirst({
      where: { customerName: review.customerName, comment: review.comment },
    });
    if (!existing) {
      await prisma.review.create({ data: review });
    }
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
