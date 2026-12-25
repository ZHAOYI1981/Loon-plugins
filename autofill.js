// Autofill：为家里局域网 IP 网页的登录表单补 autocomplete，方便 iOS 自动填充账号密码。
// 配合 Autofill.lpx 的 http-response 使用（requires-body=true）。
(function () {
  var body = $response && $response.body;
  if (!body || typeof body !== "string") return $done({});

  var headers = ($response && $response.headers) || {};
  var contentType = "";
  for (var key in headers) {
    if (key.toLowerCase() === "content-type") contentType = String(headers[key]);
  }
  if (contentType && contentType.toLowerCase().indexOf("text/html") === -1) return $done({});
  if (!/<input\b/i.test(body)) return $done({});

  function attr(tag, name) {
    var m = tag.match(new RegExp("\\b" + name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))", "i"));
    return m ? (m[1] || m[2] || m[3] || "") : "";
  }

  function setAutocomplete(tag, value) {
    if (/\bautocomplete\s*=/i.test(tag)) {
      return tag.replace(/\bautocomplete\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i, 'autocomplete="' + value + '"');
    }
    return tag.replace(/<input/i, '<input autocomplete="' + value + '"');
  }

  var changed = false;
  var result = body.replace(/<input\b[^>]*>/gi, function (tag) {
    var type = (attr(tag, "type") || "text").toLowerCase();
    var hint = [attr(tag, "name"), attr(tag, "id"), attr(tag, "placeholder"), attr(tag, "aria-label")].join(" ").toLowerCase();
    var value = "";
    if (type === "password") {
      value = /new|register|signup|注册|新密码/.test(hint) ? "new-password" : "current-password";
    } else if (type === "email" || /e-?mail|邮箱/.test(hint)) {
      value = "email";
    } else if ((type === "text" || type === "tel" || type === "number" || type === "") &&
               /user|account|login|name|账号|帐号|用户名|账户|手机|电话/.test(hint)) {
      value = "username";
    }
    if (!value) return tag;
    var next = setAutocomplete(tag, value);
    if (next !== tag) changed = true;
    return next;
  });

  $done(changed ? { body: result } : {});
})();
