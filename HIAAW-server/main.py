import os
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Query
from googleapiclient.discovery import build
from typing import List, Dict, Any
from pydantic import BaseModel

app = FastAPI(
    title="H:IAW API",
    description="""
    유튜브 영상 검색 및 웹소켓 기반 **실시간 화면/데이터 동기화**를 제공하는 백엔드 서버입니다.
    - 서버가 방(Room) 단위로 데이터를 관리하여 새로고침해도 데이터가 유지됩니다.
    """,
    version="1.0.0",
)

YOUTUBE_API_KEY = "AIzaSyC6ffDpRPBFBEwAOOGN4YooCjs0UfyRn0E"
MAGIC_KEYWORDS = "Lofi background"

# ---------------------------------------------------------
# [새로 추가됨] 가상의 데이터베이스 역할 (나중에 SQLite/MySQL 등으로 교체)
# ---------------------------------------------------------
class RoomDB:
    def __init__(self):
        # room_id를 키로 하여 방의 데이터를 저장하는 딕셔너리
        # 예: {"room_123": {"current_video": "vid_abc", "todos": ["밥먹기", "코딩하기"]}}
        self.data: Dict[str, Dict[str, Any]] = {}

    def get_room(self, room_id: str) -> Dict[str, Any]:
        """방 데이터 가져오기 (방이 없으면 초기화하여 반환)"""
        if room_id not in self.data:
            self.data[room_id] = {
                "current_video": None, 
                "todos": []
            }
        return self.data[room_id]

    def update_room(self, room_id: str, payload: dict):
        """클라이언트가 보낸 액션에 맞춰 DB 업데이트"""
        room = self.get_room(room_id)
        action = payload.get("action")
        
        # 클라이언트가 보낸 데이터 종류에 따라 다르게 처리
        if action == "change_video":
            room["current_video"] = payload.get("video_id")
        elif action == "add_todo":
            room["todos"].append(payload.get("todo_text"))
        elif action == "delete_todo":
            todo = payload.get("todo_text")
            if todo in room["todos"]:
                room["todos"].remove(todo)

db = RoomDB()

# ---------------------------------------------------------
# [수정됨] 웹소켓 연결 관리자
# ---------------------------------------------------------
class ConnectionManager:
    def __init__(self):
        self.connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, room_id: str):
        await websocket.accept()

        if room_id not in self.connections:
            self.connections[room_id] = []
        self.connections[room_id].append(websocket)

        # [핵심 변경 포인트] 
        # 기존: 방장에게 sync_request 요청
        # 변경: 접속하자마자 서버(DB)에서 최신 데이터를 꺼내서 '나(새 접속자)'에게만 바로 쏴줌
        current_room_state = db.get_room(room_id)
        await websocket.send_json({
            "action": "init_sync",
            "data": current_room_state
        })

    def disconnect(self, websocket: WebSocket, room_id: str):
        if room_id in self.connections:
            self.connections[room_id].remove(websocket)
            if not self.connections[room_id]:
                del self.connections[room_id]

    async def broadcast(self, room_id: str, data: dict):
        """방에 있는 '모든' 유저에게 메시지 전송"""
        if room_id in self.connections:
            for connection in self.connections[room_id]:
                await connection.send_json(data)

manager = ConnectionManager()

# ---------------------------------------------------------
# API 라우터 (기존과 동일)
# ---------------------------------------------------------
class VideoResult(BaseModel):
    type: str
    videoId: str
    embedUrl: str
    title: str

@app.get("/", tags=["General"])
def root():
    return {"message": "Welcome to the YouTube Vibe Search API!"} 

@app.post("/search-vibe", tags=["Video Search"], response_model=List[VideoResult])
def search_youtube_vibe(query: str = Query(..., description="검색 키워드")):
    youtube = build('youtube', 'v3', developerKey=YOUTUBE_API_KEY)
    search_query = f"{query} {MAGIC_KEYWORDS}"
    
    request = youtube.search().list(
        q=search_query, part='snippet', type='video', maxResults=10,
        order='viewCount', safeSearch='strict', videoDuration='long'
    )
    response = request.execute()
    
    if not response.get('items'):
        return []
        
    return [
        {
            "type": "youtube",
            "videoId": video['id']['videoId'],
            "embedUrl": f"https://www.youtube.com/embed/{video['id']['videoId']}?autoplay=1&controls=0&mute=1&loop=1&playlist={video['id']['videoId']}&showinfo=0&modestbranding=1",
            "title": video['snippet']['title']
        }
        for video in response['items']
    ]

# ---------------------------------------------------------
# [수정됨] 웹소켓 엔드포인트
# ---------------------------------------------------------
@app.websocket("/ws/{room_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str):
    # 1. 연결 및 초기 데이터 전송 (connect 메서드 내에서 처리됨)
    await manager.connect(websocket, room_id)
    
    try:
        while True:
            # 2. 누군가 영상 변경, 투두 추가 등의 이벤트를 보냄
            payload = await websocket.receive_json()
            
            # 3. [중요] DB에 먼저 반영하여 서버 데이터를 최신화
            db.update_room(room_id, payload)
            
            # 4. 방에 있는 모든 사람(나 포함)에게 변경된 사실을 방송
            await manager.broadcast(room_id, payload)
            
    except WebSocketDisconnect:
        manager.disconnect(websocket, room_id)