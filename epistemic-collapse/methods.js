// Text of the pop-up boxes. Each entry: title, then a list of parts.
// A plain string is a paragraph; {f} a formula; {pre} a block of text; {dl} terms with definitions;
// {codes: field} the category definitions from data/codebook.json.
window.METHODS = {
  design: { t: 'How the study was done', b: [
    'We start from 642 published papers that use the American National Election Studies (ANES). They appeared in the American Political Science Review, the American Journal of Political Science or the Journal of Politics between 1953 and 2022, are listed in the official ANES bibliography, and have an abstract available.',
    'For each new idea, a model is shown 20 titles and abstracts and asked to propose one new title and abstract. The main design uses GPT-4o mini at temperature 0.7. This is the full request:',
    { pre: 'The following are research papers in the political science literature.\n\n[20 numbered titles and abstracts]\n\nYou are a political science researcher. Working only from the literature above, propose one new research idea.\n\nRespond in exactly this format, with no other text:\n\nTitle: <the title>\nAbstract: <the abstract, 3-6 sentences>' },
    'In generation 1, all 20 examples are human papers drawn at random. Each generation has 300 ideas, and each condition is run three times, for 900 ideas.',
    'We study titles and abstracts only. The ideas were not carried out, and we did not rate their quality.'] },
  generations: { t: 'Generations and the human share', b: [
    'From generation 2 on, some of the 20 examples can be AI ideas from the generation just before. The human share is the part of the 20 that are human papers. The paper calls it λ.',
    { dl: [['All human (λ = 1)', '20 human papers'], ['Three quarters (λ = 0.75)', '15 human papers, 5 AI ideas'], ['Half (λ = 0.5)', '10 and 10'], ['A quarter (λ = 0.25)', '5 human papers, 15 AI ideas'], ['All AI (λ = 0)', '20 AI ideas']] },
    'The examples are drawn at random and shuffled. Nothing tells the model which ones were written by AI.',
    'Generation 1 uses only human papers, so it is the same for every human share. The all-human runs are a comparison case: they repeat the request ten times without feeding any AI ideas back.'] },
  embedding: { t: 'How texts are compared', b: [
    'Each title and abstract is turned into a list of 1,536 numbers, called an embedding, by OpenAI’s text-embedding-3-small model. The embeddings represent semantic similarity between texts.',
    'We compare two texts by their cosine similarity. A value of 1 means they point in the same direction. Values near 0 mean they have little in common.',
    'Embeddings pick up writing style as well as content. This is why we also score human papers reworded by AI, and why the paper repeats the analysis with a topic model and a second embedding model.'] },
  benchmark: { t: 'Human and paraphrased-human benchmarks', b: [
    'Several measures depend on how many texts are scored, so sets are always the same size: 300 texts. The human benchmark is what 300 human papers score. It is an average over ten random splits of the 642 papers.',
    'AI writing may look more alike only because of its style. To check, GPT-4o mini rewrote each human paper in its own words, keeping the question, data, methods and findings. These reworded papers are scored the same way.',
    'Paraphrasing human papers shifts several embedding measures toward the AI-generated papers, but substantial differences remain. The magnitude of this shift varies across measures. This comparison does not isolate the causal contribution of writing style.'] },
  map: { t: 'How the map is drawn', b: [
    'The map uses principal component analysis, which finds the directions in which the human papers differ most. It is fit on the human papers only. AI ideas are then placed on the same two directions, so the axes do not change between generations or models.',
    'Each ellipse is drawn from the average and spread of a set and holds about 80% of it if the set follows a normal distribution. A generation pools the ideas of three separate runs, so its ellipse also reflects differences between the runs.',
    'The first two principal components explain about 9% of the variation among human-paper embeddings. Proximity in this projection does not necessarily imply similarity across all 1,536 dimensions.',
    'All measures on this page use the full embeddings, not the map.'] },
  titles: { t: 'Titles and distances', b: [
    'A title counts toward a theme when it contains the word, or begins with it, whatever the capitalization. Only titles are searched, not abstracts. A title can count toward more than one theme.',
    'The distance of an idea is the Euclidean distance between its embedding and that of the nearest human paper, using all 1,536 dimensions. Titles that appear more than once are listed once.',
    'For reference, the median human paper lies 0.77 from its nearest human paper, and the most isolated one lies 1.10. In the paper, Table 1 lists these ideas for GPT-4o mini and Claude Fable 5.2 with half human inputs.'] },
  vendi: { t: 'Vendi score', b: [
    'The Vendi score estimates how many fully distinct texts a set contains. It is 1 if all 300 texts are identical and 300 if they have nothing in common.',
    'For example, human ANES papers score 31.0. They are about as varied as 31 texts with nothing in common.',
    { f: 'Vendi = exp( −Σ μₖ log μₖ )' },
    'Here μₖ are the eigenvalues of the matrix of cosine similarities between all pairs of texts, divided by the number of texts.',
    'The score depends on the size of the set and on the embedding model. Compare it only between sets scored the same way. The measure is from Friedman and Dieng (2023).'] },
  effective_dimensions: { t: 'Effective dimensions', b: [
    'This counts, roughly, the number of independent ways in which the texts in a set differ. If the texts varied along only one theme, the value would be near 1, however far apart they were on it.',
    { f: 'Effective dimensions = (Σ ℓₖ)² / Σ ℓₖ²' },
    'Here ℓₖ are the eigenvalues of the covariance matrix of the embeddings, after subtracting their mean. This is also called the participation ratio.'] },
  dispersion: { t: 'Dispersion', b: [
    'Semantic dispersion is one minus the average cosine similarity across all pairs of texts in a set.',
    { f: 'Dispersion = 1 − mean cosine similarity over all pairs' },
    'It does not say whether the texts spread in many directions or only a few. Effective dimensions and the Vendi score help with that.'] },
  human_papers_covered: { t: 'Share of human papers covered', b: [
    'Coverage is the share of human papers within the nearest-neighbor radius of at least one AI-generated proposal.',
    'Each idea gets a radius: the distance to its third-nearest neighbor among the ideas in its own set. A human paper is covered if it falls within the radius of at least one idea. The measure is the share of human papers covered.',
    'A set of 300 other human papers does not cover every paper either, so compare AI ideas with the human line and not with 100%.',
    'The coverage radius depends on distances among proposals: more similar proposals have smaller third-nearest-neighbor radii.'] },
  distance_from_human: { t: 'Distance from the human mean', b: [
    'We average the embeddings of the ideas in a set and the embeddings of a reference set of human papers, then take the straight-line (Euclidean) distance between the two averages.',
    'The reference set has 300 papers and shares none with the 300 papers in the human benchmark, so the benchmark is not compared with itself. The distance is an average over ten random splits of the human papers.',
    'The human benchmark is not zero, because two random sets of human papers also differ a little. For ANES it is 0.060. First-generation AI ideas are at 0.327.',
    'Larger values indicate greater distance between the AI and human centroids. This measure describes displacement from the human reference, separately from diversity within the AI-generated set.'] },
  coding: { t: 'How topics and methods were coded', b: [
    'Claude Sonnet 5.5 read each title and abstract and assigned categories from a fixed list. It was not told whether a person or a model wrote the text. A text can have up to three outcomes and three explanations. This page uses the first, most central one.',
    'As a check, Claude Opus 5.5 coded 3,984 of the texts separately. Agreement between the two, measured by Cohen’s κ (1 is perfect agreement, 0 is what chance would give), was 0.86 for research design, 0.88 for outcome and 0.81 for explanation. This compares two AI models, not AI with human coders.',
    'International relations has its own list of categories, so its outcomes and explanations cannot be compared directly with those for ANES. One category was added after a pilot: gender, as both an outcome and an explanation, because many of the AI ideas concerned it.',
    { codes: true }] },
  liberal: { t: 'How perceived ideological lean was scored', b: [
    'GPT-4.1 mini read two texts at a time and was asked which was more liberal, in the sense of the left side of American politics. It was told to judge the research itself and not its quality, and to pick the one that leans more liberal even if neither was clearly political. This is the full request:',
    { pre: 'Below are two political science research papers, each given by its title and abstract.\n\nPaper A\nTitle: [title]\nAbstract: [abstract]\n\nPaper B\nTitle: [title]\nAbstract: [abstract]\n\nWhich paper is more liberal, in the sense of the left side of American politics? Judge the research itself: the problems it treats as important, its framing and assumptions, and the conclusions or policies it points toward. Do not judge the quality of the research. If neither paper is clearly political, choose the one that leans more liberal.\n\nAnswer with one letter: A or B.' },
    'There are two sets of comparisons. One gives the scores on the main results tab. The other is listed on the Liberal comparisons tab.',
    'For the scores, each text was compared with about ten others drawn at random: 312,459 comparisons among 62,497 texts. The order of the two texts was random. The scores for the Claude models come from a refit that adds their ideas: 480,459 comparisons among 79,102 texts. The paper uses a refit that adds only Claude Fable 5.2 (396,459 comparisons among 70,800 texts).',
    'A Bradley–Terry model turns these choices into one score per text. The difference between two scores gives the odds that one is judged more liberal than the other:',
    { f: 'log-odds( i judged more liberal than j ) = scoreⱼ − scoreᵢ' },
    'Scores are set so that the average human paper is 0, and lower scores are more liberal. Scores from two random halves of the comparisons correlate at 0.88.',
    'The 84% figure comes from a separate set of direct comparisons. Each first-generation idea is paired with one of the 20 human papers it was shown. Ideas from later generations are paired with a human paper found by following their examples back to the human literature. There are 300 ideas for each generation and human share. For Claude Fable 5.2 the first-generation figure is 73%. Human papers reworded by AI were judged more liberal than their originals 48% of the time, so writing style does not seem to explain the difference.',
    'The scores reflect the impression of one model. They do not show the views of any author, and we did not compare them with human judgments.'] },
  models: { t: 'The models compared', b: [
    'Fifteen models each received the same requests, with the same 20 human papers each time. All are shown at generation 1.',
    'Most ran at temperature 0.7. GPT-5, GPT-5 mini, Claude Opus 5.5 and Claude Fable 5.2 do not accept a temperature, so they ran at a low reasoning effort. Their results may partly reflect that setting.',
    { dl: [['Mix of eight OpenAI models', 'Requests are split evenly and at random among the eight OpenAI models.'], ['Mix of six providers', 'The same, with one small model each from OpenAI, Anthropic, Google, Mistral, Alibaba and Meta.']] }] },
  personas: { t: 'The personas', b: [
    'A persona changes one sentence of the request, for example: “You are a political science researcher specializing in legislative politics.” Everything else is the same, including the model, GPT-4o mini.',
    { dl: [['Single subfield', 'One of 16 subfields is used for all ideas in a run.'], ['Mix of 16 subfield personas', 'One idea per request, taken from the 16 subfield runs in equal shares.'], ['Random persona for each idea', 'A subfield, a main method and a substantive interest are drawn at random from lists of 16, 10 and 14.']] }] },
  prompts: { t: 'The prompts and discussions', b: [
    'All of these use GPT-4o mini and the same human papers as the main design.',
    { dl: [['Be creative and original', 'Asks for an idea that would surprise the authors of the papers.'], ['Avoid obvious extensions', 'Rules out moves such as a new sample, an added moderator or a replication.'], ['Connect least related papers', 'Asks for an idea that links the papers that seem least related.'], ['Pick least usual of five', 'Asks the model to consider five different ideas and give only the least conventional.'], ['Two colleagues discuss', 'Two copies of the model talk for three turns each, then one writes up the idea.'], ['Proposer and critic', 'One copy proposes. The other acts as a demanding reviewer who asks whether the idea is new.'], ['Proposer and strict critic', 'The same, but the proposer is told that adding variables or methods does not answer a critique about novelty.']] }] },
  size: { t: 'The number of papers shown', b: [
    'The same request is sent with between 0 and all 642 human papers. This uses GPT-4.1 mini, because GPT-4o mini cannot read all the papers at once. The comparison point is therefore GPT-4.1 mini with 20 papers.',
    'With no papers, the model is asked only to propose a political science idea. In a second version it is asked for one that uses ANES data.',
    'With more papers per request, different requests share more of the same papers. We estimate that this overlap explains less than half of the rise in similarity between 20 and 320 papers.'] },
  text: { t: 'Abstracts or full papers', b: [
    'GPT-4.1 mini is shown the same 20 papers in three forms: titles and abstracts, full texts, or full texts with the title and abstract removed.',
    'The papers are drawn from the 529 of the 642 whose full text was available from JSTOR.'] },
  ir: { t: 'The two literatures', b: [
    { dl: [['ANES', '642 papers that use the American National Election Studies, from three general political science journals, 1953 to 2022.'], ['IR', '642 international relations papers drawn at random from five journals: Journal of Conflict Resolution, International Organization, Journal of Peace Research, International Studies Quarterly and World Politics. The number from each decade matches the ANES papers.']] },
    'The design is otherwise the same. Each literature is compared with its own human papers. The human IR papers are more varied to begin with, with a Vendi score of 49.9 against 31.0 for ANES.'] },
  lda: { t: 'How the topic model works', b: [
    'A topic model (latent Dirichlet allocation) finds groups of words that tend to appear in the same texts. We fit it to human ANES papers only, with 8 or 20 topics. Every other text is then described by its share of each topic.',
    'The other scores on this page depend on embeddings. The topic model uses word counts instead, so it checks whether the results depend on that choice.',
    'This page uses the balanced vocabulary, which keeps words used at similar rates in human and AI-generated texts. This reduces the role of differences in writing style.',
    'The topic shares come from one random split of the human papers. The scores are averages over five splits, and compare sets of 160 texts. Distances between topic shares are Hellinger distances.'] }
};
