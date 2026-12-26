-- CreateTable
CREATE TABLE "OnboardingStatus" (
    "shop" TEXT NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OnboardingStatus_pkey" PRIMARY KEY ("shop")
);
