# RoomSplit backend

## Run
1. Node 18.11+ and MongoDB as a replica set (Atlas, or `mongod --replSet rs0` then `mongosh --eval "rs.initiate()"`).
2. `npm install`
3. `cp .env.example .env` and set `MONGO_URI`, `JWT_SECRET`.
4. `npm run dev`
5. `npm test` (calculator), `npm run smoke` (API flow, server running; creates test data).

## Sample requests
Send `Authorization: Bearer <token>` on everything except register and login.

    POST /api/auth/register {"name":"Ajay","email":"ajay@x.com","password":"password123"}
    201 {"token":"…","user":{"_id":"…","name":"Ajay","email":"ajay@x.com","createdAt":"…"}}

    POST /api/auth/login {"email":"ajay@x.com","password":"password123"}
    POST /api/groups {"name":"Flat 101"}            201 {"group":{…,"inviteCode":"9F2A11C0B7"}}
    POST /api/groups/join {"inviteCode":"9F2A11C0B7"}
    POST /api/expenses {"groupId":"…","title":"Wi-Fi","amount":600,"paidBy":"…","participants":["…","…","…"]}
    GET  /api/balances/:groupId/me
    200 {"balance":-200,"youOwe":200,"owedToYou":0,"payments":[{"from":{…},"to":{…},"amount":200}]}
    POST /api/settlements {"groupId":"…","sender":"…","receiver":"…","amount":50}
    400 {"message":"Amount exceeds outstanding debt of ₹…"}

Also: `DELETE /api/groups/:groupId/members/:userId` (creator only, member must be settled).

## Decisions
- **Settlement signs:** the spec had them reversed. A payment is added to the sender and subtracted from the receiver, otherwise paying would increase the debt.
- **Debts are net per group:** a sender can pay any member who is owed money, up to the smaller of the two balances.
- **Money:** calculated in integer paise.
- **Transactions:** expense and settlement writes lock the group document to stop concurrent overpayment.
