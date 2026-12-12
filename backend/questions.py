"""Original CLF-C02 study battles for Cloud Defender: Alien Fleet.

60 original teaching scenarios (20 Beginner, 20 Intermediate, 20 Legend)
aligned with the Official AWS Certified Cloud Practitioner (CLF-C02) Exam Guide.
"""
from questions_beginner import BEGINNER_QUESTIONS
from questions_intermediate import INTERMEDIATE_QUESTIONS
from questions_legend import LEGEND_QUESTIONS

TOPICS = [
    {
        "slug": "cloud-concepts",
        "day": "Day 1",
        "title": "Cloud Concepts & Global Infrastructure",
        "short_title": "Cloud Concepts",
        "description": "Elasticity, IaaS/PaaS/SaaS, Regions, Availability Zones, Edge Locations, and CapEx vs. OpEx.",
        "source_label": "AWS Global Infrastructure & Cloud Concepts",
        "source_url": "https://aws.amazon.com/about-aws/global-infrastructure/",
    },
    {
        "slug": "security-identity",
        "day": "Day 2",
        "title": "Security, Identity & Compliance",
        "short_title": "Security & Identity",
        "description": "Shared Responsibility Model, IAM roles & MFA, Shield, WAF, GuardDuty, Macie, CloudTrail, and Config.",
        "source_label": "AWS Shared Responsibility Model & Security",
        "source_url": "https://aws.amazon.com/compliance/shared-responsibility-model/",
    },
    {
        "slug": "services-pricing-support",
        "day": "Day 3",
        "title": "AWS Services, Pricing & Support",
        "short_title": "Services, Pricing & Support",
        "description": "EC2 vs. Lambda, S3 vs. EBS, RDS vs. DynamoDB, pricing models, billing tools, and AWS Support plans.",
        "source_label": "AWS Pricing & Support Plans",
        "source_url": "https://aws.amazon.com/pricing/",
    },
    {
        "slug": "well-architected-review",
        "day": "Day 4",
        "title": "Well-Architected Framework & Review",
        "short_title": "Well-Architected & Review",
        "description": "The 6 Pillars, Well-Architected Tool, Trusted Advisor, and Disaster Recovery strategies.",
        "source_label": "AWS Well-Architected Framework",
        "source_url": "https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html",
    },
]

FIGHTERS = [
    {
        "id": "beginner",
        "name": "Viper Mk-I",
        "class_name": "Stealth Recon Interceptor",
        "difficulty_label": "Beginner",
        "tier_tag": "EASY • FOUNDATIONS",
        "weapon": "Cyan Plasma Railgun",
        "accent": "#38bdf8",
        "description": "Core AWS CLF-C02 building blocks: Regions, AZs, IAM basics, S3, EC2, and pay-as-you-go fundamentals.",
    },
    {
        "id": "intermediate",
        "name": "Striker X-7",
        "class_name": "Twin-Tail Strike Fighter",
        "difficulty_label": "Intermediate",
        "tier_tag": "MID • SCENARIOS",
        "weapon": "Twin Amber Pulse Cannons",
        "accent": "#f59e0b",
        "description": "Real-world architecture scenarios: Multi-AZ failover, KMS, CloudFront, Savings Plans, and DR tradeoffs.",
    },
    {
        "id": "legend",
        "name": "Titan Omega",
        "class_name": "Heavy Assault Starfighter",
        "difficulty_label": "Legend",
        "tier_tag": "HARD • EXAM TRAPS",
        "weapon": "Hyper-Violet Particle Lance",
        "accent": "#c084fc",
        "description": "Exam-day tricky distinctions: WAF vs Shield, GuardDuty vs Macie, Gateway Endpoints, and RPO vs RTO.",
    },
]

ROOMS = [
    {
        "number": 1,
        "name": "Wave 1: Alien Raider Wing",
        "subtitle": "Planet Nimbus is under attack! Shoot down the alien raiders with sharp AWS answers.",
    },
    {
        "number": 2,
        "name": "Wave 2: Heavy Assault Cruiser",
        "subtitle": "Shields recharged to 100%! Stop the armored cruiser before it reaches Planet Nimbus.",
    },
    {
        "number": 3,
        "name": "Wave 3: Dreadnought Flagship",
        "subtitle": "Final boss wave! Destroy the colossal flagship to save Planet Nimbus.",
    },
]

QUESTIONS = BEGINNER_QUESTIONS + INTERMEDIATE_QUESTIONS + LEGEND_QUESTIONS
