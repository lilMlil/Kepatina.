package lv.kepatina.app;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "CareWidget")
public class WidgetPlugin extends Plugin {
    @PluginMethod public void update(PluginCall call) {
        Context context = getContext();
        context.getSharedPreferences("widget", 0).edit()
            .putString("summary", call.getString("summary", "")).apply();
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, CareWidget.class));
        new CareWidget().onUpdate(context, manager, ids);
        call.resolve();
    }
}
