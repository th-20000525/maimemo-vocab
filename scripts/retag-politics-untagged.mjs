#!/usr/bin/env node
/**
 * Strict retag of all ·未细分 politics wrong-pool questions
 * to existing categoryOrder leaves. Prefer correct-option text.
 * May correct subjectLabel when content clearly belongs elsewhere.
 */
import fs from "fs";

const FILES = [
  "311/politics/wrong/questions.js",
  "311/politics/wrong/questions-docx-batch-1.js",
  "311/politics/wrong/questions-docx-batch-2.js",
  "311/politics/wrong/questions-docx-batch-3.js",
  "311/politics/wrong/questions-docx-batch-4.js",
  "311/politics/wrong/questions-docx-batch-5.js",
  "311/politics/wrong/questions-docx-batch-6.js",
];

const LEAVES = new Set([
  "马克思主义基本理论", "唯物论", "唯物辩证法", "认识论", "唯物史观", "商品与货币",
  "资本主义经济制度", "垄断资本与经济全球化", "社会主义与共产主义", "马原·未细分",
  "思想理论与「两个结合」", "中国式现代化与民族复兴", "高质量发展与经济建设",
  "改革开放与发展动力", "民主政治与全面依法治国", "文化建设与文化自信",
  "民生保障与共同富裕", "生态文明与绿色发展", "国家安全、国防与祖国统一",
  "中国特色大国外交", "党的领导与自我革命", "新思想·未细分",
  "毛泽东思想的形成与活的灵魂", "新民主主义革命理论", "社会主义改造理论",
  "社会主义建设道路初步探索", "邓小平理论", "「三个代表」重要思想", "科学发展观",
  "中国特色社会主义理论体系与新时代", "毛中特·未细分",
  "近代中国的开端与反侵略斗争", "洋务运动、维新变法与辛亥革命",
  "新文化运动、五四运动与中国共产党创建", "国民革命与土地革命战争",
  "全民族抗战与抗日战争胜利", "解放战争与新中国成立", "社会主义革命、建设与探索",
  "改革开放与中国特色社会主义", "新时代与民族复兴", "史纲·未细分",
  "思想道德与法律关系", "人生观与人生价值", "理想信念", "中国精神与爱国主义",
  "社会主义核心价值观", "道德规范与修养", "法治思想与法律基础", "思修·未细分",
]);

const SUBJECT_OF = {
  "马克思主义基本理论": "马原", "唯物论": "马原", "唯物辩证法": "马原", "认识论": "马原",
  "唯物史观": "马原", "商品与货币": "马原", "资本主义经济制度": "马原",
  "垄断资本与经济全球化": "马原", "社会主义与共产主义": "马原", "马原·未细分": "马原",
  "思想理论与「两个结合」": "新思想", "中国式现代化与民族复兴": "新思想",
  "高质量发展与经济建设": "新思想", "改革开放与发展动力": "新思想",
  "民主政治与全面依法治国": "新思想", "文化建设与文化自信": "新思想",
  "民生保障与共同富裕": "新思想", "生态文明与绿色发展": "新思想",
  "国家安全、国防与祖国统一": "新思想", "中国特色大国外交": "新思想",
  "党的领导与自我革命": "新思想", "新思想·未细分": "新思想",
  "毛泽东思想的形成与活的灵魂": "毛中特", "新民主主义革命理论": "毛中特",
  "社会主义改造理论": "毛中特", "社会主义建设道路初步探索": "毛中特",
  "邓小平理论": "毛中特", "「三个代表」重要思想": "毛中特", "科学发展观": "毛中特",
  "中国特色社会主义理论体系与新时代": "毛中特", "毛中特·未细分": "毛中特",
  "近代中国的开端与反侵略斗争": "史纲", "洋务运动、维新变法与辛亥革命": "史纲",
  "新文化运动、五四运动与中国共产党创建": "史纲", "国民革命与土地革命战争": "史纲",
  "全民族抗战与抗日战争胜利": "史纲", "解放战争与新中国成立": "史纲",
  "社会主义革命、建设与探索": "史纲", "改革开放与中国特色社会主义": "史纲",
  "新时代与民族复兴": "史纲", "史纲·未细分": "史纲",
  "思想道德与法律关系": "思修", "人生观与人生价值": "思修", "理想信念": "思修",
  "中国精神与爱国主义": "思修", "社会主义核心价值观": "思修",
  "道德规范与修养": "思修", "法治思想与法律基础": "思修", "思修·未细分": "思修",
};

/** id -> category (subjectLabel inferred from leaf) */
const MAP = {
  // —— questions.js 马原·未细分 (uploaded-wrong-my-*) ——
  "uploaded-wrong-my-001": "唯物辩证法",
  "uploaded-wrong-my-002": "认识论",
  "uploaded-wrong-my-003": "认识论",
  "uploaded-wrong-my-004": "资本主义经济制度",
  "uploaded-wrong-my-005": "社会主义与共产主义",
  "uploaded-wrong-my-006": "改革开放与发展动力",
  "uploaded-wrong-my-007": "社会主义与共产主义",
  "uploaded-wrong-my-008": "民生保障与共同富裕",
  "uploaded-wrong-my-009": "社会主义建设道路初步探索",
  "uploaded-wrong-my-010": "文化建设与文化自信",
  "uploaded-wrong-my-011": "垄断资本与经济全球化",
  "uploaded-wrong-my-012": "民主政治与全面依法治国",
  "uploaded-wrong-my-013": "唯物史观",
  "uploaded-wrong-my-014": "认识论",
  "uploaded-wrong-my-015": "邓小平理论",
  "uploaded-wrong-my-016": "社会主义与共产主义",
  "uploaded-wrong-my-017": "资本主义经济制度",
  "uploaded-wrong-my-018": "毛泽东思想的形成与活的灵魂",
  "uploaded-wrong-my-019": "社会主义与共产主义",
  "uploaded-wrong-my-020": "生态文明与绿色发展",
  "uploaded-wrong-my-021": "垄断资本与经济全球化",
  "uploaded-wrong-my-022": "国家安全、国防与祖国统一",
  "uploaded-wrong-my-023": "商品与货币",
  "uploaded-wrong-my-024": "认识论",
  "uploaded-wrong-my-025": "邓小平理论",
  "uploaded-wrong-my-026": "民生保障与共同富裕",
  "uploaded-wrong-my-027": "国家安全、国防与祖国统一",
  "uploaded-wrong-my-028": "唯物史观",
  "uploaded-wrong-my-029": "资本主义经济制度",
  "uploaded-wrong-my-030": "垄断资本与经济全球化",
  "uploaded-wrong-my-031": "唯物辩证法",
  "uploaded-wrong-my-032": "唯物史观",
  "uploaded-wrong-my-033": "资本主义经济制度",
  "uploaded-wrong-my-034": "资本主义经济制度",
  "uploaded-wrong-my-035": "邓小平理论",
  "uploaded-wrong-my-036": "垄断资本与经济全球化",
  "uploaded-wrong-my-037": "认识论",
  "uploaded-wrong-my-038": "商品与货币",
  "uploaded-wrong-my-039": "中国式现代化与民族复兴",
  "uploaded-wrong-my-040": "人生观与人生价值",
  "uploaded-wrong-my-041": "法治思想与法律基础",
  "uploaded-wrong-my-042": "改革开放与中国特色社会主义",
  "uploaded-wrong-my-043": "思想理论与「两个结合」",
  "uploaded-wrong-my-044": "思想理论与「两个结合」",
  "uploaded-wrong-my-045": "改革开放与发展动力",
  "uploaded-wrong-my-046": "高质量发展与经济建设",
  "uploaded-wrong-my-047": "马克思主义基本理论",
  "uploaded-wrong-my-048": "社会主义与共产主义",
  "uploaded-wrong-my-049": "唯物论",
  "uploaded-wrong-my-050": "唯物论",
  "uploaded-wrong-my-051": "认识论",
  "uploaded-wrong-my-052": "认识论",
  "uploaded-wrong-my-053": "认识论",
  "uploaded-wrong-my-054": "认识论",
  "uploaded-wrong-my-055": "唯物史观",
  "uploaded-wrong-my-056": "唯物史观",
  "uploaded-wrong-my-057": "唯物史观",
  "uploaded-wrong-my-058": "唯物史观",
  "uploaded-wrong-my-059": "商品与货币",
  "uploaded-wrong-my-060": "资本主义经济制度",
  "uploaded-wrong-my-061": "资本主义经济制度",
  "uploaded-wrong-my-062": "资本主义经济制度",
  "uploaded-wrong-my-063": "资本主义经济制度",
  "uploaded-wrong-my-064": "资本主义经济制度",
  "uploaded-wrong-my-065": "商品与货币",
  "uploaded-wrong-my-066": "商品与货币",
  "uploaded-wrong-my-067": "资本主义经济制度",
  "uploaded-wrong-my-068": "垄断资本与经济全球化",
  "uploaded-wrong-my-069": "垄断资本与经济全球化",
  "uploaded-wrong-my-070": "垄断资本与经济全球化",
  "uploaded-wrong-my-071": "社会主义与共产主义",
  "uploaded-wrong-my-072": "社会主义与共产主义",
  "uploaded-wrong-my-073": "社会主义与共产主义",
  "uploaded-wrong-my-074": "社会主义与共产主义",
  "uploaded-wrong-my-075": "社会主义与共产主义",
  "uploaded-wrong-my-076": "唯物史观",
  "uploaded-wrong-my-077": "认识论",
  "uploaded-wrong-my-078": "唯物史观",
  "uploaded-wrong-my-079": "资本主义经济制度",
  "uploaded-wrong-my-080": "资本主义经济制度",
  "uploaded-wrong-my-081": "毛泽东思想的形成与活的灵魂",
  "uploaded-wrong-my-082": "唯物史观",
  "uploaded-wrong-my-083": "垄断资本与经济全球化",
  "uploaded-wrong-my-084": "唯物论",
  "uploaded-wrong-my-085": "社会主义建设道路初步探索",
  "uploaded-wrong-my-086": "高质量发展与经济建设",
  "uploaded-wrong-my-087": "认识论",
  "uploaded-wrong-my-088": "民主政治与全面依法治国",
  "uploaded-wrong-my-089": "唯物史观",
  "uploaded-wrong-my-090": "高质量发展与经济建设",
  "uploaded-wrong-my-091": "法治思想与法律基础",
  "uploaded-wrong-my-092": "认识论",
  "uploaded-wrong-my-093": "唯物辩证法",
  "uploaded-wrong-my-094": "改革开放与发展动力",
  "uploaded-wrong-my-095": "资本主义经济制度",
  "uploaded-wrong-my-096": "社会主义与共产主义",
  "uploaded-wrong-my-097": "唯物史观",
  "uploaded-wrong-my-098": "国家安全、国防与祖国统一",

  // —— batch1 马原 ——
  "politics-docx-batch1-001": "认识论",
  "politics-docx-batch1-002": "唯物史观",
  "politics-docx-batch1-003": "垄断资本与经济全球化",
  "politics-docx-batch1-004": "唯物论",
  "politics-docx-batch1-005": "唯物辩证法",
  "politics-docx-batch1-006": "唯物辩证法",
  "politics-docx-batch1-007": "资本主义经济制度",
  "politics-docx-batch1-008": "唯物史观",
  "politics-docx-batch1-009": "资本主义经济制度",
  "politics-docx-batch1-010": "唯物史观",
  "politics-docx-batch1-011": "资本主义经济制度",
  "politics-docx-batch1-012": "唯物辩证法",
  "politics-docx-batch1-013": "垄断资本与经济全球化",
  "politics-docx-batch1-014": "资本主义经济制度",
  "politics-docx-batch1-015": "垄断资本与经济全球化",

  // —— batch1 毛中特 ——
  "politics-docx-batch1-016": "毛泽东思想的形成与活的灵魂",
  "politics-docx-batch1-017": "毛泽东思想的形成与活的灵魂",
  "politics-docx-batch1-018": "新民主主义革命理论",
  "politics-docx-batch1-019": "社会主义改造理论",
  "politics-docx-batch1-020": "邓小平理论",
  "politics-docx-batch1-021": "邓小平理论",
  "politics-docx-batch1-022": "邓小平理论",
  "politics-docx-batch1-023": "科学发展观",
  "politics-docx-batch1-024": "新民主主义革命理论",
  "politics-docx-batch1-025": "新民主主义革命理论",
  "politics-docx-batch1-026": "社会主义改造理论",
  "politics-docx-batch1-027": "社会主义建设道路初步探索",
  "politics-docx-batch1-028": "邓小平理论",
  "politics-docx-batch1-029": "邓小平理论",
  "politics-docx-batch1-030": "邓小平理论",
  "politics-docx-batch1-031": "邓小平理论",
  "politics-docx-batch1-032": "「三个代表」重要思想",
  "politics-docx-batch1-033": "科学发展观",
  "politics-docx-batch1-034": "毛泽东思想的形成与活的灵魂",
  "politics-docx-batch1-035": "社会主义建设道路初步探索",
  "politics-docx-batch1-036": "新民主主义革命理论",
  "politics-docx-batch1-037": "社会主义改造理论",
  "politics-docx-batch1-038": "邓小平理论",
  "politics-docx-batch1-039": "邓小平理论",
  "politics-docx-batch1-040": "新民主主义革命理论",

  // —— batch1 新思想 ——
  "politics-docx-batch1-041": "中国式现代化与民族复兴",
  "politics-docx-batch1-042": "中国式现代化与民族复兴",
  "politics-docx-batch1-043": "民主政治与全面依法治国",
  "politics-docx-batch1-044": "国家安全、国防与祖国统一",
  "politics-docx-batch1-045": "民生保障与共同富裕",
  "politics-docx-batch1-046": "民主政治与全面依法治国",
  "politics-docx-batch1-047": "国家安全、国防与祖国统一",
  "politics-docx-batch1-048": "党的领导与自我革命",
  "politics-docx-batch1-049": "改革开放与发展动力",
  "politics-docx-batch1-050": "思想理论与「两个结合」",
  "politics-docx-batch1-051": "国家安全、国防与祖国统一",
  "politics-docx-batch1-052": "改革开放与发展动力",
  "politics-docx-batch1-053": "民主政治与全面依法治国",
  "politics-docx-batch1-054": "高质量发展与经济建设",
  "politics-docx-batch1-055": "中国式现代化与民族复兴",
  "politics-docx-batch1-056": "民生保障与共同富裕",
  "politics-docx-batch1-057": "中国特色大国外交",
  "politics-docx-batch1-058": "党的领导与自我革命",
  "politics-docx-batch1-059": "民主政治与全面依法治国",
  "politics-docx-batch1-060": "高质量发展与经济建设",
  "politics-docx-batch1-061": "高质量发展与经济建设",
  "politics-docx-batch1-062": "中国特色大国外交",

  // —— batch1 史纲 ——
  "politics-docx-batch1-063": "近代中国的开端与反侵略斗争",
  "politics-docx-batch1-064": "新文化运动、五四运动与中国共产党创建",
  "politics-docx-batch1-065": "新文化运动、五四运动与中国共产党创建",
  "politics-docx-batch1-066": "全民族抗战与抗日战争胜利",
  "politics-docx-batch1-067": "解放战争与新中国成立",
  "politics-docx-batch1-068": "近代中国的开端与反侵略斗争",
  "politics-docx-batch1-069": "洋务运动、维新变法与辛亥革命",
  "politics-docx-batch1-070": "洋务运动、维新变法与辛亥革命",
  "politics-docx-batch1-071": "国民革命与土地革命战争",
  "politics-docx-batch1-072": "全民族抗战与抗日战争胜利",
  "politics-docx-batch1-073": "全民族抗战与抗日战争胜利",
  "politics-docx-batch1-074": "社会主义革命、建设与探索",
  "politics-docx-batch1-075": "近代中国的开端与反侵略斗争",
  "politics-docx-batch1-076": "洋务运动、维新变法与辛亥革命",

  // —— batch1 思修 ——
  "politics-docx-batch1-077": "道德规范与修养",
  "politics-docx-batch1-078": "社会主义核心价值观",
  "politics-docx-batch1-079": "法治思想与法律基础",
  "politics-docx-batch1-080": "法治思想与法律基础",
  "politics-docx-batch1-081": "法治思想与法律基础",
  "politics-docx-batch1-082": "法治思想与法律基础",
  "politics-docx-batch1-083": "中国精神与爱国主义",
  "politics-docx-batch1-084": "社会主义核心价值观",
  "politics-docx-batch1-085": "道德规范与修养",
  "politics-docx-batch1-086": "思想道德与法律关系",
  "politics-docx-batch1-087": "法治思想与法律基础",
  "politics-docx-batch1-088": "法治思想与法律基础",
  "politics-docx-batch1-089": "法治思想与法律基础",
  "politics-docx-batch1-090": "中国精神与爱国主义",
  "politics-docx-batch1-091": "法治思想与法律基础",

  // —— batch2 马原 ——
  "politics-docx-batch2-001": "垄断资本与经济全球化",
  "politics-docx-batch2-002": "垄断资本与经济全球化",
  "politics-docx-batch2-003": "马克思主义基本理论",
  "politics-docx-batch2-004": "马克思主义基本理论",
  "politics-docx-batch2-005": "唯物论",
  "politics-docx-batch2-006": "认识论",
  "politics-docx-batch2-007": "资本主义经济制度",
  "politics-docx-batch2-008": "资本主义经济制度",
  "politics-docx-batch2-009": "社会主义与共产主义",
  "politics-docx-batch2-010": "资本主义经济制度",
  "politics-docx-batch2-011": "垄断资本与经济全球化",
  "politics-docx-batch2-012": "社会主义与共产主义",
  "politics-docx-batch2-013": "唯物辩证法",
  "politics-docx-batch2-014": "垄断资本与经济全球化",
  "politics-docx-batch2-015": "社会主义与共产主义",
  "politics-docx-batch2-016": "社会主义与共产主义",

  // —— batch2 毛中特 ——
  "politics-docx-batch2-017": "邓小平理论",
  "politics-docx-batch2-018": "邓小平理论",
  "politics-docx-batch2-019": "邓小平理论",
  "politics-docx-batch2-020": "毛泽东思想的形成与活的灵魂",
  "politics-docx-batch2-021": "「三个代表」重要思想",
  "politics-docx-batch2-022": "邓小平理论",
  "politics-docx-batch2-023": "邓小平理论",

  // —— batch2 新思想 ——
  "politics-docx-batch2-024": "党的领导与自我革命",
  "politics-docx-batch2-025": "文化建设与文化自信",
  "politics-docx-batch2-026": "党的领导与自我革命",
  "politics-docx-batch2-027": "高质量发展与经济建设",
  "politics-docx-batch2-028": "生态文明与绿色发展",
  "politics-docx-batch2-029": "民主政治与全面依法治国",
  "politics-docx-batch2-030": "国家安全、国防与祖国统一",
  "politics-docx-batch2-031": "中国特色大国外交",
  "politics-docx-batch2-032": "思想理论与「两个结合」",
  "politics-docx-batch2-033": "党的领导与自我革命",
  "politics-docx-batch2-034": "党的领导与自我革命",
  "politics-docx-batch2-035": "高质量发展与经济建设",
  "politics-docx-batch2-036": "思想理论与「两个结合」",
  "politics-docx-batch2-037": "国家安全、国防与祖国统一",
  "politics-docx-batch2-038": "中国精神与爱国主义",
  "politics-docx-batch2-039": "高质量发展与经济建设",
  "politics-docx-batch2-040": "中国特色大国外交",
  "politics-docx-batch2-041": "党的领导与自我革命",
  "politics-docx-batch2-042": "高质量发展与经济建设",
  "politics-docx-batch2-043": "中国特色大国外交",
  "politics-docx-batch2-044": "高质量发展与经济建设",
  "politics-docx-batch2-045": "文化建设与文化自信",
  "politics-docx-batch2-046": "高质量发展与经济建设",
  "politics-docx-batch2-047": "生态文明与绿色发展",
  "politics-docx-batch2-048": "党的领导与自我革命",
  "politics-docx-batch2-049": "民主政治与全面依法治国",
  "politics-docx-batch2-050": "民生保障与共同富裕",
  "politics-docx-batch2-051": "党的领导与自我革命",
  "politics-docx-batch2-052": "中国特色大国外交",
  "politics-docx-batch2-053": "高质量发展与经济建设",
  "politics-docx-batch2-054": "中国特色大国外交",

  // —— batch2 史纲 ——
  "politics-docx-batch2-055": "国民革命与土地革命战争",
  "politics-docx-batch2-056": "全民族抗战与抗日战争胜利",
  "politics-docx-batch2-057": "新文化运动、五四运动与中国共产党创建",
  "politics-docx-batch2-058": "社会主义革命、建设与探索",
  "politics-docx-batch2-059": "新文化运动、五四运动与中国共产党创建",
  "politics-docx-batch2-060": "洋务运动、维新变法与辛亥革命",
  "politics-docx-batch2-061": "全民族抗战与抗日战争胜利",
  "politics-docx-batch2-062": "社会主义革命、建设与探索",
  "politics-docx-batch2-063": "解放战争与新中国成立",
  "politics-docx-batch2-064": "国民革命与土地革命战争",
  "politics-docx-batch2-065": "解放战争与新中国成立",
  "politics-docx-batch2-066": "国民革命与土地革命战争",
  "politics-docx-batch2-067": "国民革命与土地革命战争",
  "politics-docx-batch2-068": "全民族抗战与抗日战争胜利",
  "politics-docx-batch2-069": "改革开放与中国特色社会主义",
  "politics-docx-batch2-070": "新文化运动、五四运动与中国共产党创建",

  // —— batch2 思修 ——
  "politics-docx-batch2-071": "理想信念",
  "politics-docx-batch2-072": "道德规范与修养",
  "politics-docx-batch2-073": "法治思想与法律基础",
  "politics-docx-batch2-074": "法治思想与法律基础",
  "politics-docx-batch2-075": "法治思想与法律基础",

  // —— batch3 ——
  "politics-docx-batch3-001": "中国式现代化与民族复兴",
  "politics-docx-batch3-002": "道德规范与修养",
  "politics-docx-batch3-003": "中国特色大国外交",
  "politics-docx-batch3-004": "认识论",
  "politics-docx-batch3-005": "垄断资本与经济全球化",
  "politics-docx-batch3-006": "生态文明与绿色发展",
  "politics-docx-batch3-007": "新文化运动、五四运动与中国共产党创建",
  "politics-docx-batch3-008": "唯物史观",
  "politics-docx-batch3-009": "民生保障与共同富裕",
  "politics-docx-batch3-010": "邓小平理论",
  "politics-docx-batch3-011": "党的领导与自我革命",
  "politics-docx-batch3-012": "唯物史观",
  "politics-docx-batch3-013": "资本主义经济制度",
  "politics-docx-batch3-014": "社会主义建设道路初步探索",
  "politics-docx-batch3-015": "生态文明与绿色发展",
  "politics-docx-batch3-016": "改革开放与发展动力",
  "politics-docx-batch3-017": "新民主主义革命理论",
  "politics-docx-batch3-018": "国民革命与土地革命战争",
  "politics-docx-batch3-019": "邓小平理论",
  "politics-docx-batch3-020": "资本主义经济制度",
  "politics-docx-batch3-021": "新民主主义革命理论",
  "politics-docx-batch3-022": "民生保障与共同富裕",
  "politics-docx-batch3-023": "国民革命与土地革命战争",
  "politics-docx-batch3-024": "解放战争与新中国成立",
  "politics-docx-batch3-025": "唯物辩证法",
  "politics-docx-batch3-026": "唯物史观",
  "politics-docx-batch3-027": "高质量发展与经济建设",
  "politics-docx-batch3-028": "全民族抗战与抗日战争胜利",
  "politics-docx-batch3-029": "邓小平理论",
  "politics-docx-batch3-030": "社会主义核心价值观",
  "politics-docx-batch3-031": "法治思想与法律基础",
  "politics-docx-batch3-032": "中国特色大国外交",
  "politics-docx-batch3-033": "社会主义与共产主义",
  "politics-docx-batch3-034": "中国精神与爱国主义",
  "politics-docx-batch3-035": "国民革命与土地革命战争",
  "politics-docx-batch3-036": "国民革命与土地革命战争",
  "politics-docx-batch3-037": "唯物辩证法",
  "politics-docx-batch3-038": "唯物史观",
  "politics-docx-batch3-039": "民生保障与共同富裕",
  "politics-docx-batch3-040": "全民族抗战与抗日战争胜利",
  "politics-docx-batch3-041": "社会主义建设道路初步探索",
  "politics-docx-batch3-042": "党的领导与自我革命",
  "politics-docx-batch3-043": "高质量发展与经济建设",
  "politics-docx-batch3-044": "认识论",
  "politics-docx-batch3-045": "高质量发展与经济建设",
  "politics-docx-batch3-046": "改革开放与发展动力",
  "politics-docx-batch3-047": "中国特色大国外交",
  "politics-docx-batch3-048": "唯物辩证法",
  "politics-docx-batch3-049": "高质量发展与经济建设",
  "politics-docx-batch3-050": "全民族抗战与抗日战争胜利",
  "politics-docx-batch3-051": "中国特色大国外交",
  "politics-docx-batch3-052": "民生保障与共同富裕",
  "politics-docx-batch3-053": "高质量发展与经济建设",
  "politics-docx-batch3-054": "洋务运动、维新变法与辛亥革命",
  "politics-docx-batch3-055": "党的领导与自我革命",
  "politics-docx-batch3-056": "认识论",
  "politics-docx-batch3-057": "唯物史观",
  "politics-docx-batch3-058": "资本主义经济制度",
  "politics-docx-batch3-059": "邓小平理论",
  "politics-docx-batch3-060": "民生保障与共同富裕",
  "politics-docx-batch3-061": "生态文明与绿色发展",
  "politics-docx-batch3-062": "高质量发展与经济建设",
  "politics-docx-batch3-063": "社会主义革命、建设与探索",
  "politics-docx-batch3-064": "社会主义建设道路初步探索",
  "politics-docx-batch3-065": "国家安全、国防与祖国统一",
};

function loadFile(path) {
  const raw = fs.readFileSync(path, "utf8");
  if (raw.startsWith("window.QUESTION_BANK = ")) {
    return {
      kind: "assign",
      bank: JSON.parse(raw.replace(/^window\.QUESTION_BANK\s*=\s*/, "").replace(/;\s*$/, "")),
      raw,
    };
  }
  if (raw.startsWith("window.QUESTION_BANK.push(...")) {
    const json = raw
      .replace(/^window\.QUESTION_BANK\.push\(\.\.\./, "")
      .replace(/\);\s*$/, "");
    return { kind: "push", bank: JSON.parse(json), raw };
  }
  throw new Error("Unknown format: " + path);
}

function saveFile(path, kind, bank) {
  const body = JSON.stringify(bank, null, 2);
  if (kind === "assign") {
    fs.writeFileSync(path, `window.QUESTION_BANK = ${body}\n`);
  } else {
    fs.writeFileSync(path, `window.QUESTION_BANK.push(...${body});\n`);
  }
}

// Validate map
for (const [id, cat] of Object.entries(MAP)) {
  if (!LEAVES.has(cat)) {
    console.error("Unknown leaf:", id, cat);
    process.exit(1);
  }
}

const beforeUnd = {};
const afterUnd = {};
const changes = [];
const missing = [];
const subjectShift = [];

for (const path of FILES) {
  const { kind, bank } = loadFile(path);
  for (const q of bank) {
    const wasUnd = (q.category || "").includes("未细分");
    if (wasUnd) {
      beforeUnd[q.subjectLabel] = (beforeUnd[q.subjectLabel] || 0) + 1;
      const cat = MAP[q.id];
      if (!cat) {
        missing.push(q.id);
        continue;
      }
      const subj = SUBJECT_OF[cat];
      if (q.subjectLabel !== subj || q.category !== cat) {
        changes.push({
          id: q.id,
          from: `${q.subjectLabel}/${q.category}`,
          to: `${subj}/${cat}`,
        });
        if (q.subjectLabel !== subj) {
          subjectShift.push({ id: q.id, from: q.subjectLabel, to: subj, cat });
        }
      }
      q.category = cat;
      q.subjectLabel = subj;
    }
  }
  for (const q of bank) {
    if ((q.category || "").includes("未细分")) {
      afterUnd[q.subjectLabel] = (afterUnd[q.subjectLabel] || 0) + 1;
    }
  }
  saveFile(path, kind, bank);
}

console.log("MAP size", Object.keys(MAP).length);
console.log("before 未细分", beforeUnd);
console.log("after 未细分", afterUnd);
console.log("changed", changes.length);
console.log("subject shifts", subjectShift.length);
if (missing.length) {
  console.error("MISSING MAP for", missing);
  process.exit(1);
}
if (Object.keys(afterUnd).length) {
  console.error("Still have 未细分", afterUnd);
  process.exit(1);
}

fs.writeFileSync(
  "/tmp/politics-retag/change-log.json",
  JSON.stringify({ beforeUnd, afterUnd, changes, subjectShift }, null, 2)
);
console.log("OK wrote change-log");
