package lv.kepatina.app;
import android.content.Intent;
import android.speech.RecognizerIntent;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import java.util.ArrayList;

@CapacitorPlugin(name="CareVoice")
public class VoicePlugin extends Plugin {
 @PluginMethod
 public void listen(PluginCall call) {
  Intent i=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
  i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
  i.putExtra(RecognizerIntent.EXTRA_LANGUAGE,call.getString("lang"));
  i.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE,true);
  try { startActivityForResult(call,i,"heard"); }
  catch(Exception e){call.reject("Unavailable");}
 }
 @ActivityCallback
 private void heard(PluginCall call, ActivityResult result){
  if(call==null)return;
  Intent data=result.getData();
  ArrayList<String> words=data==null?null:data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
  if(words==null||words.isEmpty()){call.reject("No speech");return;}
  JSObject response=new JSObject();
  response.put("text",words.get(0));
  call.resolve(response);
 }
}
