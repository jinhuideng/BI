// 选材知识库数据文件

const materialKnowledgeData = {
  "equipment": [
    {
      "id": "E001",
      "name": "航空发动机",
      "type": "装备",
      "model": "涡扇发动机系列",
      "description": "用于军民用飞机的高性能航空发动机，包含压气机、燃烧室、涡轮等核心部件。",
      "components": [
        {
          "id": "C001",
          "name": "压气机",
          "type": "部件",
          "description": "负责空气压缩，工作温度范围 -50°C ~ 600°C",
          "environment": {
            "temperature": "-50°C ~ 600°C",
            "pressure": "高压",
            "corrosion": "中度"
          },
          "parts": [
            {
              "id": "P001",
              "name": "压气机叶片",
              "type": "零件",
              "description": "压气机核心旋转部件，承受高速旋转和气动载荷",
              "requirements": "高强度、耐疲劳、轻量化、抗振动",
              "performanceRequirements": {
                "temperature": "400-600°C",
                "strength": "高强度要求",
                "fatigue": "高循环疲劳性能",
                "weight": "轻量化设计"
              },
              "materials": [
                {
                  "id": "M001",
                  "name": "TC4",
                  "fullName": "Ti-6Al-4V",
                  "category": "钛合金",
                  "standard": "GB/T 3620.1",
                  "status": "在用",
                  "recommendation": "首选",
                  "composition": {
                    "Ti": "余量",
                    "Al": "5.5-6.75",
                    "V": "3.5-4.5",
                    "Fe": "≤0.30",
                    "O": "≤0.20",
                    "C": "≤0.08",
                    "N": "≤0.05",
                    "H": "≤0.015"
                  },
                  "mechanicalProperties": {
                    "tensileStrength": { "value": 895, "unit": "MPa", "condition": "退火态" },
                    "yieldStrength": { "value": 825, "unit": "MPa", "condition": "退火态" },
                    "elongation": { "value": 10, "unit": "%", "condition": "退火态" },
                    "hardness": { "value": 36, "unit": "HRC" },
                    "impactToughness": { "value": 35, "unit": "J/cm²" },
                    "fatigueLimit": { "value": 500, "unit": "MPa", "cycles": "10^7" }
                  },
                  "physicalProperties": {
                    "density": { "value": 4.43, "unit": "g/cm³" },
                    "meltingPoint": { "value": 1660, "unit": "°C" },
                    "thermalConductivity": { "value": 7.2, "unit": "W/(m·K)", "temperature": "20°C" },
                    "thermalExpansion": { "value": 8.9, "unit": "10⁻⁶/K", "temperature": "20-100°C" },
                    "elasticModulus": { "value": 110, "unit": "GPa" }
                  },
                  "processProperties": {
                    "weldability": { "rating": 4, "note": "可焊性良好，需要保护气氛" },
                    "forgeability": { "rating": 5, "note": "可锻性优异" },
                    "machinability": { "rating": 3, "note": "切削加工性一般" },
                    "castability": { "rating": 2, "note": "铸造性能较差" }
                  },
                  "suppliers": [
                    {
                      "name": "宝钛集团",
                      "form": "棒材/锻件",
                      "certification": "AS9100D",
                      "contact": "www.baoti.com"
                    },
                    {
                      "name": "西部超导",
                      "form": "棒材/丝材",
                      "certification": "NADCAP",
                      "contact": "www.western-superconducting.com"
                    }
                  ],
                  "applications": [
                    { "equipment": "航空发动机", "component": "压气机", "part": "压气机叶片" },
                    { "equipment": "航空发动机", "component": "压气机", "part": "压气机盘" }
                  ],
                  "temperatureRange": { "min": -100, "max": 550 }
                },
                {
                  "id": "M002",
                  "name": "TC11",
                  "fullName": "Ti-6.5Al-3.5Mo-1.5Zr-0.3Si",
                  "category": "钛合金",
                  "standard": "GB/T 3620.1",
                  "status": "在用",
                  "recommendation": "备选",
                  "composition": {
                    "Ti": "余量",
                    "Al": "6.0-7.0",
                    "Mo": "3.0-4.0",
                    "Zr": "1.0-2.0",
                    "Si": "0.15-0.40",
                    "Fe": "≤0.25",
                    "C": "≤0.05"
                  },
                  "mechanicalProperties": {
                    "tensileStrength": { "value": 1030, "unit": "MPa", "condition": "固溶时效" },
                    "yieldStrength": { "value": 950, "unit": "MPa", "condition": "固溶时效" },
                    "elongation": { "value": 8, "unit": "%", "condition": "固溶时效" },
                    "hardness": { "value": 38, "unit": "HRC" },
                    "impactToughness": { "value": 30, "unit": "J/cm²" },
                    "fatigueLimit": { "value": 550, "unit": "MPa", "cycles": "10^7" }
                  },
                  "physicalProperties": {
                    "density": { "value": 4.48, "unit": "g/cm³" },
                    "meltingPoint": { "value": 1650, "unit": "°C" },
                    "thermalConductivity": { "value": 6.8, "unit": "W/(m·K)", "temperature": "20°C" },
                    "thermalExpansion": { "value": 9.2, "unit": "10⁻⁶/K", "temperature": "20-100°C" },
                    "elasticModulus": { "value": 112, "unit": "GPa" }
                  },
                  "processProperties": {
                    "weldability": { "rating": 3, "note": "可焊性一般" },
                    "forgeability": { "rating": 4, "note": "可锻性良好" },
                    "machinability": { "rating": 3, "note": "切削加工性一般" },
                    "castability": { "rating": 2, "note": "铸造性能较差" }
                  },
                  "suppliers": [
                    {
                      "name": "宝钛集团",
                      "form": "棒材/锻件",
                      "certification": "AS9100D",
                      "contact": "www.baoti.com"
                    }
                  ],
                  "applications": [
                    { "equipment": "航空发动机", "component": "压气机", "part": "压气机叶片" }
                  ],
                  "temperatureRange": { "min": -100, "max": 500 }
                },
                {
                  "id": "M005",
                  "name": "GH4169",
                  "fullName": "镍基高温合金",
                  "category": "高温合金",
                  "standard": "GB/T 14992",
                  "status": "在用",
                  "recommendation": "可用",
                  "composition": {
                    "Ni": "50.0-55.0",
                    "Cr": "17.0-21.0",
                    "Fe": "余量",
                    "Nb": "4.75-5.50",
                    "Mo": "2.8-3.3",
                    "Ti": "0.65-1.15",
                    "Al": "0.30-0.70"
                  },
                  "mechanicalProperties": {
                    "tensileStrength": { "value": 1275, "unit": "MPa", "condition": "固溶+时效" },
                    "yieldStrength": { "value": 1035, "unit": "MPa", "condition": "固溶+时效" },
                    "elongation": { "value": 12, "unit": "%", "condition": "固溶+时效" },
                    "hardness": { "value": 40, "unit": "HRC" },
                    "impactToughness": { "value": 25, "unit": "J/cm²" },
                    "fatigueLimit": { "value": 600, "unit": "MPa", "cycles": "10^7" }
                  },
                  "physicalProperties": {
                    "density": { "value": 8.24, "unit": "g/cm³" },
                    "meltingPoint": { "value": 1290, "unit": "°C" },
                    "thermalConductivity": { "value": 11.4, "unit": "W/(m·K)", "temperature": "20°C" },
                    "thermalExpansion": { "value": 13.0, "unit": "10⁻⁶/K", "temperature": "20-100°C" },
                    "elasticModulus": { "value": 211, "unit": "GPa" }
                  },
                  "processProperties": {
                    "weldability": { "rating": 4, "note": "可焊性良好" },
                    "forgeability": { "rating": 3, "note": "可锻性一般" },
                    "machinability": { "rating": 2, "note": "切削加工性较差" },
                    "castability": { "rating": 3, "note": "铸造性能一般" }
                  },
                  "suppliers": [
                    {
                      "name": "抚顺特钢",
                      "form": "棒材/锻件",
                      "certification": "AS9100D",
                      "contact": "www.fushunspecialsteel.com"
                    }
                  ],
                  "applications": [
                    { "equipment": "航空发动机", "component": "压气机", "part": "压气机叶片" },
                    { "equipment": "航空发动机", "component": "涡轮", "part": "涡轮盘" }
                  ],
                  "temperatureRange": { "min": -253, "max": 700 }
                }
              ]
            },
            {
              "id": "P002",
              "name": "压气机盘",
              "type": "零件",
              "description": "压气机的关键承力部件，连接叶片并传递扭矩",
              "requirements": "高强度、高损伤容限、耐高温、抗疲劳",
              "performanceRequirements": {
                "temperature": "400-600°C",
                "strength": "极高强度要求",
                "fractureToughness": "高断裂韧性",
                "fatigue": "长寿命疲劳性能"
              },
              "materials": [
                {
                  "id": "M003",
                  "name": "TC17",
                  "fullName": "Ti-5Al-2Sn-2Zr-4Mo-4Cr",
                  "category": "钛合金",
                  "standard": "GB/T 3620.1",
                  "status": "在用",
                  "recommendation": "首选",
                  "composition": {
                    "Ti": "余量",
                    "Al": "4.5-5.5",
                    "Sn": "1.6-2.4",
                    "Zr": "1.6-2.4",
                    "Mo": "3.5-4.5",
                    "Cr": "3.5-4.5",
                    "Fe": "≤0.25"
                  },
                  "mechanicalProperties": {
                    "tensileStrength": { "value": 1100, "unit": "MPa", "condition": "固溶时效" },
                    "yieldStrength": { "value": 1000, "unit": "MPa", "condition": "固溶时效" },
                    "elongation": { "value": 6, "unit": "%", "condition": "固溶时效" },
                    "hardness": { "value": 40, "unit": "HRC" },
                    "impactToughness": { "value": 28, "unit": "J/cm²" },
                    "fatigueLimit": { "value": 580, "unit": "MPa", "cycles": "10^7" }
                  },
                  "physicalProperties": {
                    "density": { "value": 4.65, "unit": "g/cm³" },
                    "meltingPoint": { "value": 1640, "unit": "°C" },
                    "thermalConductivity": { "value": 6.5, "unit": "W/(m·K)", "temperature": "20°C" },
                    "thermalExpansion": { "value": 9.0, "unit": "10⁻⁶/K", "temperature": "20-100°C" },
                    "elasticModulus": { "value": 114, "unit": "GPa" }
                  },
                  "processProperties": {
                    "weldability": { "rating": 3, "note": "焊接难度较大" },
                    "forgeability": { "rating": 4, "note": "可锻性良好" },
                    "machinability": { "rating": 2, "note": "切削加工困难" },
                    "castability": { "rating": 2, "note": "铸造性能较差" }
                  },
                  "suppliers": [
                    {
                      "name": "宝钛集团",
                      "form": "锻件",
                      "certification": "AS9100D",
                      "contact": "www.baoti.com"
                    },
                    {
                      "name": "西部超导",
                      "form": "锻件",
                      "certification": "AS9100D/NADCAP",
                      "contact": "www.western-superconducting.com"
                    }
                  ],
                  "applications": [
                    { "equipment": "航空发动机", "component": "压气机", "part": "压气机盘" }
                  ],
                  "temperatureRange": { "min": -100, "max": 450 }
                }
              ]
            }
          ]
        },
        {
          "id": "C002",
          "name": "涡轮",
          "type": "部件",
          "description": "高温高压核心部件，工作温度 800°C ~ 1200°C",
          "environment": {
            "temperature": "800°C ~ 1200°C",
            "pressure": "极高压",
            "corrosion": "高温氧化"
          },
          "parts": [
            {
              "id": "P003",
              "name": "涡轮叶片",
              "type": "零件",
              "description": "涡轮段的关键部件，承受极端高温和高速燃气冲击",
              "requirements": "极端耐高温、抗蠕变、抗氧化、抗热疲劳",
              "performanceRequirements": {
                "temperature": "900-1200°C",
                "creep": "优异的抗蠕变性能",
                "oxidation": "高温抗氧化性能",
                "thermalFatigue": "抗热疲劳性能"
              },
              "materials": [
                {
                  "id": "M004",
                  "name": "DD6",
                  "fullName": "第二代单晶高温合金",
                  "category": "高温合金",
                  "standard": "HB 7824",
                  "status": "在用",
                  "recommendation": "首选",
                  "composition": {
                    "Ni": "余量",
                    "Cr": "3.8-4.8",
                    "Co": "8.5-9.5",
                    "W": "7.0-9.0",
                    "Mo": "1.5-2.5",
                    "Al": "5.2-6.2",
                    "Ta": "6.0-8.5",
                    "Re": "1.6-2.4",
                    "Hf": "0.05-0.15"
                  },
                  "mechanicalProperties": {
                    "tensileStrength": { "value": 1350, "unit": "MPa", "condition": "热处理后，室温" },
                    "yieldStrength": { "value": 1050, "unit": "MPa", "condition": "热处理后，室温" },
                    "elongation": { "value": 6, "unit": "%", "condition": "热处理后" },
                    "hardness": { "value": 42, "unit": "HRC" },
                    "creepStrength": { "value": 450, "unit": "MPa", "condition": "1100°C/100h" },
                    "thermalFatigueLife": { "value": 800, "unit": "cycles", "condition": "1100°C" }
                  },
                  "physicalProperties": {
                    "density": { "value": 8.86, "unit": "g/cm³" },
                    "meltingPoint": { "value": 1380, "unit": "°C" },
                    "thermalConductivity": { "value": 10.2, "unit": "W/(m·K)", "temperature": "1000°C" },
                    "thermalExpansion": { "value": 14.5, "unit": "10⁻⁶/K", "temperature": "20-1000°C" },
                    "elasticModulus": { "value": 130, "unit": "GPa", "temperature": "1000°C" }
                  },
                  "processProperties": {
                    "weldability": { "rating": 1, "note": "不推荐焊接" },
                    "forgeability": { "rating": 1, "note": "不可锻造，定向凝固铸造" },
                    "machinability": { "rating": 2, "note": "切削加工困难" },
                    "castability": { "rating": 5, "note": "单晶铸造工艺" }
                  },
                  "suppliers": [
                    {
                      "name": "中科院金属所",
                      "form": "铸件",
                      "certification": "军工认证",
                      "contact": "www.imr.ac.cn"
                    },
                    {
                      "name": "钢研高纳",
                      "form": "铸件",
                      "certification": "GJB认证",
                      "contact": "www.gaona.com.cn"
                    }
                  ],
                  "applications": [
                    { "equipment": "航空发动机", "component": "涡轮", "part": "涡轮叶片" }
                  ],
                  "temperatureRange": { "min": -50, "max": 1150 }
                },
                {
                  "id": "M006",
                  "name": "DZ125",
                  "fullName": "定向凝固高温合金",
                  "category": "高温合金",
                  "standard": "HB 7824",
                  "status": "在用",
                  "recommendation": "备选",
                  "composition": {
                    "Ni": "余量",
                    "Cr": "8.0-10.0",
                    "Co": "9.0-11.0",
                    "W": "6.0-7.5",
                    "Mo": "2.0-3.0",
                    "Al": "5.0-6.0",
                    "Ta": "2.0-3.0",
                    "Hf": "1.0-2.0"
                  },
                  "mechanicalProperties": {
                    "tensileStrength": { "value": 1250, "unit": "MPa", "condition": "热处理后，室温" },
                    "yieldStrength": { "value": 950, "unit": "MPa", "condition": "热处理后，室温" },
                    "elongation": { "value": 7, "unit": "%", "condition": "热处理后" },
                    "hardness": { "value": 40, "unit": "HRC" },
                    "creepStrength": { "value": 380, "unit": "MPa", "condition": "1050°C/100h" },
                    "thermalFatigueLife": { "value": 600, "unit": "cycles", "condition": "1050°C" }
                  },
                  "physicalProperties": {
                    "density": { "value": 8.70, "unit": "g/cm³" },
                    "meltingPoint": { "value": 1360, "unit": "°C" },
                    "thermalConductivity": { "value": 11.0, "unit": "W/(m·K)", "temperature": "1000°C" },
                    "thermalExpansion": { "value": 14.0, "unit": "10⁻⁶/K", "temperature": "20-1000°C" },
                    "elasticModulus": { "value": 135, "unit": "GPa", "temperature": "1000°C" }
                  },
                  "processProperties": {
                    "weldability": { "rating": 1, "note": "不推荐焊接" },
                    "forgeability": { "rating": 1, "note": "不可锻造，定向凝固铸造" },
                    "machinability": { "rating": 2, "note": "切削加工困难" },
                    "castability": { "rating": 4, "note": "定向凝固铸造工艺" }
                  },
                  "suppliers": [
                    {
                      "name": "钢研高纳",
                      "form": "铸件",
                      "certification": "GJB认证",
                      "contact": "www.gaona.com.cn"
                    }
                  ],
                  "applications": [
                    { "equipment": "航空发动机", "component": "涡轮", "part": "涡轮叶片" }
                  ],
                  "temperatureRange": { "min": -50, "max": 1100 }
                }
              ]
            },
            {
              "id": "P004",
              "name": "涡轮盘",
              "type": "零件",
              "description": "涡轮段的承力盘体，连接叶片并承受离心载荷",
              "requirements": "高温强度、抗蠕变、长寿命、高可靠性",
              "performanceRequirements": {
                "temperature": "650-750°C",
                "strength": "高温高强度",
                "creep": "优异抗蠕变性能",
                "fatigue": "长寿命疲劳性能"
              },
              "materials": [
                {
                  "id": "M007",
                  "name": "FGH96",
                  "fullName": "粉末高温合金",
                  "category": "高温合金",
                  "standard": "GB/T 14992",
                  "status": "在用",
                  "recommendation": "首选",
                  "composition": {
                    "Ni": "余量",
                    "Cr": "15.0-17.0",
                    "Co": "12.5-14.5",
                    "W": "3.5-4.5",
                    "Mo": "3.5-4.5",
                    "Al": "2.0-2.5",
                    "Ti": "3.2-3.8",
                    "Nb": "0.6-1.2"
                  },
                  "mechanicalProperties": {
                    "tensileStrength": { "value": 1600, "unit": "MPa", "condition": "固溶+时效，室温" },
                    "yieldStrength": { "value": 1350, "unit": "MPa", "condition": "固溶+时效，室温" },
                    "elongation": { "value": 10, "unit": "%", "condition": "固溶+时效" },
                    "hardness": { "value": 45, "unit": "HRC" },
                    "creepStrength": { "value": 650, "unit": "MPa", "condition": "650°C/1000h" },
                    "fatigueLimit": { "value": 700, "unit": "MPa", "cycles": "10^7" }
                  },
                  "physicalProperties": {
                    "density": { "value": 8.32, "unit": "g/cm³" },
                    "meltingPoint": { "value": 1320, "unit": "°C" },
                    "thermalConductivity": { "value": 12.5, "unit": "W/(m·K)", "temperature": "650°C" },
                    "thermalExpansion": { "value": 13.5, "unit": "10⁻⁶/K", "temperature": "20-650°C" },
                    "elasticModulus": { "value": 185, "unit": "GPa", "temperature": "650°C" }
                  },
                  "processProperties": {
                    "weldability": { "rating": 2, "note": "焊接性能差" },
                    "forgeability": { "rating": 5, "note": "粉末冶金+热等静压工艺" },
                    "machinability": { "rating": 2, "note": "切削加工困难" },
                    "castability": { "rating": 1, "note": "不适合铸造" }
                  },
                  "suppliers": [
                    {
                      "name": "钢研高纳",
                      "form": "粉末冶金盘件",
                      "certification": "AS9100D/NADCAP",
                      "contact": "www.gaona.com.cn"
                    },
                    {
                      "name": "抚顺特钢",
                      "form": "粉末冶金盘件",
                      "certification": "AS9100D",
                      "contact": "www.fushunspecialsteel.com"
                    }
                  ],
                  "applications": [
                    { "equipment": "航空发动机", "component": "涡轮", "part": "涡轮盘" }
                  ],
                  "temperatureRange": { "min": -100, "max": 700 }
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};

// 导出数据
if (typeof module !== 'undefined' && module.exports) {
  module.exports = materialKnowledgeData;
}
