public class Utils
{
    public static string GetChatId(string senderId, string receiverId)
    {
        var chatId = String.Concat(receiverId, "_", senderId);
        if (string.Compare(senderId, receiverId) > 0)
        {
            chatId = String.Concat(senderId, "_", receiverId);
        }

        return chatId;
    }
}