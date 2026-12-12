package lv.kepatina.app;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.mlkit.common.model.DownloadConditions;
import com.google.mlkit.nl.translate.*;

@CapacitorPlugin(name="LocalTranslation")
public class TranslationPlugin extends Plugin {
    private Translator current;
    private String code;

    @PluginMethod
    public synchronized void prepare(PluginCall call) {
        String lang = call.getString("lang", "");
        if (!lang.matches("lt|et|de|nl|pl|sv|fi")) {
            call.reject("Unsupported language");
            return;
        }
        if (!lang.equals(code)) {
            if (current != null) current.close();
            current = Translation.getClient(new TranslatorOptions.Builder()
                .setSourceLanguage(TranslateLanguage.ENGLISH)
                .setTargetLanguage(lang).build());
            code = lang;
        }
        current.downloadModelIfNeeded(new DownloadConditions.Builder().build())
            .addOnSuccessListener(ignored -> call.resolve())
            .addOnFailureListener(error -> call.reject("Language download failed",error));
    }

    @PluginMethod
    public synchronized void translate(PluginCall call) {
        if (current == null || !code.equals(call.getString("lang"))) {
            call.reject("Inactive language");
            return;
        }
        current.translate(call.getString("text",""))
            .addOnSuccessListener(result -> {
                JSObject data = new JSObject();
                data.put("text",result);
                call.resolve(data);
            })
            .addOnFailureListener(error -> call.reject("Translation failed",error));
    }

    @Override
    protected synchronized void handleOnDestroy() {
        if (current != null) current.close();
        current = null;
        code = null;
    }
}
