from chat_service import ChatService

chat = ChatService()

query = "What is the latest creatinine for Michael Thompson?"
response = chat.process_query(query)

print(response)