"""WebSocket connectivity test script."""
import asyncio
import json
import websockets

RESULTS = {}


async def test_english_chat():
    """Test /api/english/chat WebSocket."""
    print("\n=== Testing English Chat WS ===")
    try:
        async with websockets.connect(
            "ws://localhost:8000/api/english/chat",
            ping_interval=None,
            close_timeout=10,
        ) as ws:
            print("[EnglishChat] Connected OK")
            # Send a test message
            msg = json.dumps({"type": "user_message", "content": "Hello"})
            await ws.send(msg)
            print(f"[EnglishChat] Sent: {msg}")

            # Collect first few messages
            tokens = []
            timeout_count = 0
            async for raw in ws:
                try:
                    data = json.loads(raw)
                except json.JSONDecodeError:
                    continue
                msg_type = data.get("type", "?")
                if msg_type == "llm_token":
                    tokens.append(data.get("token", ""))
                    if len(tokens) <= 3:
                        print(f"[EnglishChat] Token: {data.get('token', '')[:60]}")
                elif msg_type == "llm_done":
                    print(f"[EnglishChat] Done: {data.get('total_tokens', 0)} tokens")
                    break
                elif msg_type == "error":
                    print(f"[EnglishChat] ERROR: {data.get('message')}")
                    RESULTS["english_chat"] = "FAIL"
                    return
                timeout_count = 0  # reset on each message

            full = "".join(tokens)
            print(f"[EnglishChat] Response ({len(tokens)} chunks): {full[:200]}")
            RESULTS["english_chat"] = "PASS" if len(full) > 0 else "FAIL"
    except Exception as e:
        print(f"[EnglishChat] FAIL: {type(e).__name__}: {e}")
        RESULTS["english_chat"] = "FAIL"


async def test_emotion_chat():
    """Test /api/emotion/chat/ws WebSocket."""
    print("\n=== Testing Emotion Chat WS ===")
    try:
        async with websockets.connect(
            "ws://localhost:8000/api/emotion/chat/ws",
            ping_interval=None,
            close_timeout=10,
        ) as ws:
            print("[EmotionChat] Connected OK")
            # Send a test message
            msg = json.dumps({"type": "user_message", "content": "今天心情不太好，工作压力很大"})
            await ws.send(msg)
            print(f"[EmotionChat] Sent: {msg}")

            got_nlp = False
            got_tokens = False
            tokens = []
            async for raw in ws:
                try:
                    data = json.loads(raw)
                except json.JSONDecodeError:
                    continue
                msg_type = data.get("type", "?")
                if msg_type == "nlp_result":
                    got_nlp = True
                    print(f"[EmotionChat] NLP: emotion={data.get('emotion')}, "
                          f"persona={data.get('persona')}, "
                          f"vad={data.get('vad')}")
                elif msg_type == "llm_token":
                    got_tokens = True
                    tokens.append(data.get("token", ""))
                    if len(tokens) <= 2:
                        print(f"[EmotionChat] Token: {data.get('token', '')[:60]}")
                elif msg_type == "llm_done":
                    print(f"[EmotionChat] Done: {data.get('total_tokens', 0)} tokens")
                    break
                elif msg_type == "error":
                    print(f"[EmotionChat] ERROR: {data.get('message')}")
                    RESULTS["emotion_chat"] = "FAIL"
                    return

            full = "".join(tokens)
            print(f"[EmotionChat] NLP={got_nlp}, Tokens={got_tokens}, "
                  f"Response({len(tokens)} chunks): {full[:200]}")
            RESULTS["emotion_chat"] = "PASS" if (got_nlp and got_tokens) else "FAIL"
    except Exception as e:
        print(f"[EmotionChat] FAIL: {type(e).__name__}: {e}")
        RESULTS["emotion_chat"] = "FAIL"


async def main():
    await test_english_chat()
    await test_emotion_chat()
    print("\n=== Results ===")
    for k, v in RESULTS.items():
        status = "✅" if v == "PASS" else "❌"
        print(f"{status} {k}: {v}")


asyncio.run(main())
