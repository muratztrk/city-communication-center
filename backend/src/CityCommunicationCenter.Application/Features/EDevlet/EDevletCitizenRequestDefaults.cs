namespace CityCommunicationCenter.Application.Features.EDevlet;

public static class EDevletCitizenRequestDefaults
{
    public const string Title = "e-Devlet Vatandaş Talebi";

    public const string InformationTitle = "e-Devlet Vatandaş Bilgilendirilme İsteği";

    public const string InformationDescription = "Bilgilendirilme isteği";

    public const string InformationCancellationTitle = "e-Devlet Vatandaş Bilgilendirilme İsteği İptali";

    public const string InformationCancellationDescription = "Bilgilendirilme isteği İptali";

    public const string InformationRequestType = "Bilgilendirilme İsteği";

    public const string SourceRequest = "TalepOneri";

    public const string SourceInformation = "Bilgilendirme";

    public static bool IsConfigured(EDevletSettings? settings)
    {
        if (settings is null)
        {
            return false;
        }

        var soap = !string.IsNullOrWhiteSpace(settings.BelediyeKodu)
            && !string.IsNullOrWhiteSpace(settings.SoapKullaniciAdi)
            && !string.IsNullOrWhiteSpace(settings.SoapSifre);
        var oauth = !string.IsNullOrWhiteSpace(settings.ClientId)
            && !string.IsNullOrWhiteSpace(settings.ClientSecret);
        return soap || oauth;
    }
}
