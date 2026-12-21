// Explain the mechanism before showing the source formula or implementation.
export const patternIntuition: Record<string, string> = {
  'hub:pat-vectorization':
    'Instead of calling a function once per price, multiply a whole array of prices by the same tax factor. A numerical library can process several values per instruction. Measure the speed on your data because setup and copying also cost time.',
  'hub:pat-scaling':
    'A ₹10,000 change in salary can overwhelm a one-year change in age in a distance calculation. Express each feature relative to its training range or spread. Reuse those training values when new records arrive.',
  'hub:pat-cosine':
    'A dot product rewards both size and alignment. Cosine similarity divides by both lengths to isolate direction. Doubling a nonzero vector doubles its dot product with a fixed vector but leaves its cosine similarity unchanged. A zero vector has no direction.',
  'hub:pat-imputation':
    'A missing bill amount and a real zero mean different things. Fill the gap using a value learned from the training set, such as the median, and keep a separate flag saying which rows were filled.',
  'hub:pat-linear-margin':
    'A weighted sum can estimate a price. Logistic regression turns a score into a probability. A linear support vector machine tries to keep a wide gap between classes while penalizing violations. Choose based on the output you need.',
  'hub:pat-tree-ensembles':
    'A tree asks a sequence of questions. A random forest combines trees built with different samples and features. Boosting adds trees in sequence to correct weaknesses in the current prediction.',
  'hub:pat-distance-cluster':
    'Nearest neighbors predict from nearby labeled examples. K-means assigns points to a chosen number of centers. DBSCAN connects dense neighborhoods and can leave isolated points unassigned. The distance definition changes what counts as nearby.',
  'hub:pat-dim-reduction':
    'Compress many measurements into a smaller map. PCA finds linear directions with high variation. UMAP emphasizes neighborhoods, so gaps between distant groups on a plot need not reflect their original distances.',
  'hub:pat-mlp':
    'A feed-forward network repeatedly mixes features and applies a nonlinear function. A residual connection adds a learned correction to the original signal. A zero correction leaves that signal unchanged.',
  'hub:pat-cnn':
    'Slide one small detector over an image. The same weights can detect an edge in several places. Later layers combine local patterns into larger shapes.',
  'hub:pat-transformer':
    'Each token asks a question with its query. Keys determine how strongly other tokens match. Attention uses these scores to mix their values. A mask rules out tokens the model must not see.',
  'hub:pat-transfer':
    'Reuse a model that already recognizes useful features and train a small output layer for a new task. Compare freezing the original layers with updating a few of them on a held-out set.',
  'hub:pat-hybrid-rag':
    'An exact search can find a part number while a meaning-based search can find a paraphrase. Combine both candidate lists, remove duplicates and rescore the passages against the question before using them as evidence.',
  'hub:pat-lora':
    'Keep the original model weights fixed and learn a correction through two smaller matrices. The rank controls the width of this shortcut. A smaller rank saves trainable parameters but limits the changes it can express.',
  'hub:pat-react-agent':
    'An agent chooses a tool, observes its result and decides whether another action is needed. A separate policy checks permission and a step limit stops endless retries.',
  'hub:pat-ragas-eval':
    'Check whether retrieval found useful evidence and whether the answer used that evidence faithfully. A fluent answer can still be unsupported. Compare automated scores with human judgments on a sample.',
  'hub:pat-quantization':
    'Represent many possible weight values using fewer codes and a scale. Four bits give 16 codes. This reduces storage but introduces rounding, so compare model quality and actual memory use after conversion.',
  'hub:pat-model-router':
    'Decide whether an authorized, fresh cached answer is reusable. Otherwise send simple requests to a smaller model and escalate difficult ones. Two similar questions can still need different answers when dates or permissions differ.',
  'hub:pat-canary-shadow':
    'A shadow model processes copies while the current model serves users. A canary serves real responses to a limited audience. Disable duplicate side effects during shadowing and define a stop rule before the canary.',
  'hub:pat-drift':
    'A change in the mix of incoming data is input drift. A change in what the same inputs predict is concept drift. Track both input distributions and results once labels arrive.',
}
