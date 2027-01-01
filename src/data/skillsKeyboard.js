import {
  BookOpenText, ChartNoAxesGantt, ChartSpline, Database, Network, ScanText, MessagesSquare,
} from "lucide-react";

function skill(id, name, description, options = {}) {
  return {
    id, name, description, displayName: name, logo: id + ".svg",
    relatedProjects: [], relatedExperiences: [], ...options,
  };
}

function concept(icon, color) {
  return { icon, color, logo: null };
}

export const keyboardRows = [
  {
    category: "AI / ML",
    keys: [
      skill("python", "Python", "Model training, forecasting and data analysis.", {
        relatedProjects: ["muleradar", "glucose-forecasting", "exoscope"],
      }),
      skill("pytorch", "PyTorch", "Neural network inference and model quantization.", {
        relatedProjects: ["vigil"], relatedExperiences: ["aws"],
      }),
      skill("scikitlearn", "Scikit-learn", "Preparing features, training models and evaluating predictions.", {
        displayName: "Sklearn", relatedProjects: ["glucose-forecasting", "exoscope", "cinematch"],
      }),
      skill("xgboost", "XGBoost", "Boosted decision trees for fraud detection and glucose forecasting.", {
        relatedProjects: ["muleradar", "glucose-forecasting"],
      }),
      skill("lightgbm", "LightGBM", "Classifying account risk and filtering potential exoplanets.", {
        relatedProjects: ["muleradar", "exoscope"],
      }),
      skill("catboost", "CatBoost", "Combining boosted trees with other models to score account risk.", {
        relatedProjects: ["muleradar"],
      }),
      skill("shap", "SHAP", "Explaining how individual features influence a risk score.", {
        ...concept(ChartNoAxesGantt, "#C24F77"), relatedProjects: ["muleradar"],
      }),
      skill("rag", "Retrieval-Augmented Generation", "Retrieving relevant business records to ground AI responses.", {
        ...concept(BookOpenText, "#8962A8"), displayName: "RAG", relatedProjects: ["msme-360"],
      }),
    ],
  },
  {
    category: "Data",
    keys: [
      skill("pandas", "Pandas", "Cleaning tabular data and building time-based features.", {
        relatedProjects: ["glucose-forecasting", "metricwatch", "zippto-night-owl"],
      }),
      skill("numpy", "NumPy", "Numerical analysis of sensor readings and time series.", {
        relatedProjects: ["glucose-forecasting", "exoscope", "metricwatch"],
      }),
      skill("matplotlib", "Matplotlib", "Plotting trends, distributions and model results."),
      skill("sql", "SQL", "Querying relational data and summarizing records across tables.", {
        ...concept(Database, "#367599"),
      }),
      skill("time-series", "Time-Series Forecasting", "Predicting future values from patterns in historical readings.", {
        ...concept(ChartSpline, "#408B93"), displayName: "Time Series",
        relatedProjects: ["glucose-forecasting"], relatedExperiences: ["aws"],
      }),
      skill("ocr", "Optical Character Recognition", "Extracting text from invoices for automated processing.", {
        ...concept(ScanText, "#7955A3"), displayName: "OCR", relatedProjects: ["msme-360"],
      }),
      skill("llms", "Large Language Models", "Turning natural language instructions into structured actions.", {
        ...concept(MessagesSquare, "#278A78"), displayName: "LLMs", relatedProjects: ["msme-360", "shoppilot-ai"],
      }),
      skill("vectors", "Vector Search", "Finding business records by meaning rather than exact keywords.", {
        ...concept(Network, "#B64E6C"), displayName: "Vectors", relatedProjects: ["msme-360"],
      }),
    ],
  },
  {
    category: "Code",
    keys: [
      skill("javascript", "JavaScript", "Building interactive learning exercises and responsive websites.", {
        relatedProjects: ["orange"], relatedExperiences: ["thyright"],
      }),
      skill("typescript", "TypeScript", "Defining data types across web interfaces and APIs.", {
        relatedProjects: ["medimitra", "msme-360", "nexus-ops"],
      }),
      skill("react", "React", "Building reusable components and interactive interfaces.", {
        relatedProjects: ["muleradar", "medimitra", "msme-360"],
      }),
      skill("nextjs", "Next.js", "Building web applications with server and client components.", {
        relatedProjects: ["nexus-ops", "carbon-emission-tracking-system"],
      }),
      skill("nodejs", "Node.js", "Running backend services and third-party integrations.", {
        relatedProjects: ["msme-360", "shoppilot-ai", "carbon-emission-tracking-system"],
      }),
      skill("fastapi", "FastAPI", "Building APIs for machine learning inference and web applications.", {
        relatedProjects: ["muleradar", "medimitra", "vigil"],
      }),
      skill("cplusplus", "C++", "Implementing algorithms and working with data structures."),
      skill("java", "Java", "Organizing application logic with classes and interfaces."),
    ],
  },
  {
    category: "Cloud / DB",
    keys: [
      skill("amazonwebservices", "Amazon Web Services", "Scheduling medication reminders and processing notifications.", {
        displayName: "AWS", relatedProjects: ["medimitra"],
      }),
      skill("docker", "Docker", "Packaging services and dependencies into portable containers."),
      skill("git", "Git", "Tracking changes and collaborating through branches and pull requests.", {
        relatedExperiences: ["girlscript"],
      }),
      skill("mongodb", "MongoDB", "Storing document data and synchronizing business records.", {
        relatedProjects: ["msme-360", "quantumlab"],
      }),
      skill("postgresql", "PostgreSQL", "Managing relational data for web applications.", {
        displayName: "Postgres", relatedProjects: ["nexus-ops", "vigil", "metricwatch"],
      }),
      skill("redis", "Redis", "Managing user sessions and device-level access revocation.", {
        relatedProjects: ["nexus-ops"],
      }),
      skill("mysql", "MySQL", "Designing relational tables and writing queries."),
      skill("postman", "Postman", "Testing API endpoints and inspecting requests and responses."),
    ],
  },
];

export const keys = keyboardRows.flatMap(row => row.keys);
