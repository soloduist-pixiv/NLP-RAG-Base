"""
VAD 映射器的最外层：拼装最终 System Prompt
"""

from mapper.persona_templates import PERSONAS


def build_system_prompt(emotion_label: str, persona_name: str, intensity: float) -> str:
    """
    输入: emotion_label="愤怒委屈", persona_name="冷静安抚型", intensity=0.72
    输出: 完整的 System Prompt 字符串
    """
    persona = PERSONAS.get(persona_name, PERSONAS["日常闲聊型"])

    prompt = f"""你是高情商的AI对话助手。
【当前用户状态】: {emotion_label} (强度: {intensity:.2f})
【语气要求】: {persona['tone']}
【篇幅控制】: {persona['length']}
【对策策略】: {persona['strategy']}
【禁忌】: {persona['forbidden']}"""

    return prompt


def build_reflection(vad: dict, emotion_label: str, persona_name: str) -> str:
    """生成反思文字"""
    return (
        f"检测到用户情绪状态 (V={vad['valence']:.2f}, "
        f"A={vad['arousal']:.2f}, D={vad['dominance']:.2f})。"
        f"已切换至【{persona_name}】人格。"
    )
