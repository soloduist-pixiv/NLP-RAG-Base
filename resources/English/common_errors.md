# 中国英语学习者常见错误库

> 此文档用于 RAG 检索：当 AI 批改学生答案时，检索相关错误类型以给出精准反馈。

## E1: 时态类
| 编号 | 错误模式 | 示例 | 正确写法 | 触发词 |
|------|---------|------|---------|--------|
| E1.1 | 现在完成时误用过去式 | I have went to... | I have gone to... | have/has + 过去式 |
| E1.2 | since 从句误用 | I work here since 2020. | I have worked here since 2020. | since + 现在时 |
| E1.3 | when 从句用将来时 | When I will arrive... | When I arrive... | when + will |
| E1.4 | 一篇文章内时态跳跃 | ...went...goes... | 统一时态 | 时态切换无理由 |
| E1.5 | 虚拟语气缺失 | If I am you... | If I were you... | If I am + 虚拟场景 |

## E2: 冠词类
| 编号 | 错误模式 | 示例 | 正确写法 | 触发词 |
|------|---------|------|---------|--------|
| E2.1 | 单数可数名词无冠词 | I have cat. | I have a cat. | 单数名词前无a/an/the |
| E2.2 | 抽象名词加 the | The life is beautiful. | Life is beautiful. | the + 抽象名词 |
| E2.3 | 用在不是去上学/去医院的场景 | go to school (去接孩子) | go to the school | go to school/hospital |
| E2.4 | 第一次提及用 the | I saw the dog. | I saw a dog. | 首次提及 + the |
| E2.5 | 独一无二事物缺 the | Sun is bright. | The sun is bright. | Sun/Earth/moon 无the |

## E3: 介词类
| 编号 | 错误模式 | 示例 | 正确写法 | 触发词 |
|------|---------|------|---------|--------|
| E3.1 | arrive + to | arrive to Beijing | arrive in Beijing | arrive to |
| E3.2 | good + in | good in math | good at math | good/bad in |
| E3.3 | wait 缺 for | wait you | wait for you | wait + 人称 |
| E3.4 | discuss + about | discuss about... | discuss... | discuss about |
| E3.5 | 时间介词混淆 | in Monday | on Monday | in/on/at + 时间 |

## E4: 主谓一致类
| 编号 | 错误模式 | 示例 | 正确写法 | 触发词 |
|------|---------|------|---------|--------|
| E4.1 | 三单缺 s | He don't like it. | He doesn't like it. | he/she/it + don't |
| E4.2 | 不可数名词当复数 | The news are... | The news is... | news/advice/information + are |
| E4.3 | everyone 当复数 | Everyone have... | Everyone has... | everyone/everybody + 复数动词 |
| E4.4 | 就近一致误用 | Neither he nor I is... | Neither he nor I am... | neither...nor + 动词 |

## E5: 语序类
| 编号 | 错误模式 | 示例 | 正确写法 | 触发词 |
|------|---------|------|---------|--------|
| E5.1 | 间接问句不倒装 | I don't know what is it. | I don't know what it is. | 问句顺序嵌入陈述句 |
| E5.2 | 间接引语不倒装 | She asked where did I go. | She asked where I went. | asked/asked me + 问句语序 |
| E5.3 | 副词位置错误 | I like very much it. | I like it very much. | very much 位置 |

## E6: 词汇类
| 编号 | 错误模式 | 示例 | 正确写法 | 触发词 |
|------|---------|------|---------|--------|
| E6.1 | 形容词/名词混淆 | She is beauty. | She is beautiful. | 名词作表语当形容词 |
| E6.2 | very 修饰动词 | I very like... | I really like... | very + 动词 |
| E6.3 | 可数/不可数混淆 | many advice | much advice | many + 不可数 |
| E6.4 | 及物/不及物混淆 | I arrived the station. | I arrived at the station. | arrive + 名词无介词 |
| E6.5 | 中式直译词 | open the computer | turn on the computer | open + 电器 |

## E7: 中式英语类
| 编号 | 错误模式 | 示例 | 正确写法 | 触发词 |
|------|---------|------|---------|--------|
| E7.1 | 因为有...所以... | Because..., so... | Because... / ..., so... | Because ... so ... |
| E7.2 | 虽然有...但是... | Although..., but... | Although... / ..., but... | Although ... but ... |
| E7.3 | 多余的主语重复 | My mother she is... | My mother is... | 名词 + 代词重复主语 |
| E7.4 | 词对词直译 | people mountain people sea | huge crowds / a sea of people | 生硬的逐字翻译 |
