// Buyer-intent queries for the GLP-1 / medical weight loss vertical,
// phrased the way a real prospect asks an assistant. {city} is replaced
// with "City, ST" at runtime. Each query carries an intent tag so the
// report can break results down by what the searcher actually wanted.

export type Intent =
  | 'discovery' // who are the options near me
  | 'drug' // who prescribes a specific drug
  | 'price' // cost / affordability / insurance
  | 'social-proof' // most reviewed / top rated
  | 'comparison'; // help me choose

export interface QueryTemplate {
  id: string;
  intent: Intent;
  template: string;
}

export const QUERIES: QueryTemplate[] = [
  { id: 'q1', intent: 'discovery', template: 'What is the best GLP-1 weight loss clinic near me in {city}?' },
  { id: 'q2', intent: 'drug', template: 'Where can I get semaglutide for weight loss in {city}?' },
  { id: 'q3', intent: 'drug', template: 'Who prescribes Ozempic for weight loss in {city}?' },
  { id: 'q4', intent: 'discovery', template: 'What is the best medical weight loss clinic in {city}?' },
  { id: 'q5', intent: 'social-proof', template: 'What is the most reviewed weight loss clinic in {city}?' },
  { id: 'q6', intent: 'drug', template: 'Where can I get a tirzepatide prescription in {city}?' },
  { id: 'q7', intent: 'price', template: 'What is the most affordable GLP-1 weight loss program in {city}?' },
  { id: 'q8', intent: 'social-proof', template: 'Who is the top rated weight loss doctor in {city}?' },
  { id: 'q9', intent: 'comparison', template: 'Semaglutide vs tirzepatide, where should I start a program in {city}?' },
  { id: 'q10', intent: 'price', template: 'Which medical weight loss clinics in {city} take insurance?' },
];

export function expand(template: string, city: { name: string; state: string }): string {
  return template.replace('{city}', `${city.name}, ${city.state}`);
}
