---
layout: note-part
title: Propositions as Types
description: "Proofs as terms, dependent witnesses, and the limits of the pure cube."
parent: lambda-cube
part: 7
permalink: /notes/lambda-cube/propositions-as-types/
field: "logic & foundations"
tags:
  - lambda calculus
  - type theory
  - logic
---

<nav class="note-local-toc" aria-label="On this page">
  <p>On this page</p>
  <ol>
    <li><a href="#first-order-language">1. The language and judgments of first-order logic</a></li>
    <li><a href="#judgment">2. Proofs, assumptions, and natural deduction</a></li>
    <li><a href="#constructive">3. Why proof terms are constructive by default</a></li>
    <li><a href="#implication">4. Implication and hypothetical reasoning</a></li>
    <li><a href="#conjunction">5. Conjunction and products</a></li>
    <li><a href="#disjunction">6. Disjunction and case analysis</a></li>
    <li><a href="#bottom">7. Bottom, negation, and classical principles</a></li>
    <li><a href="#universal">8. Universal quantification and dependent functions</a></li>
    <li><a href="#sigma-rules">9. An explicit dependent-pair extension</a></li>
    <li><a href="#sigma-example">10. A genuinely dependent pair derivation</a></li>
    <li><a href="#existential">11. Witnesses, existential proofs, and proof relevance</a></li>
    <li><a href="#church-encoding">12. What an impredicative encoding eliminates</a></li>
    <li><a href="#boundaries">13. Constructive interpretation and system boundaries</a></li>
    <li><a href="#questions">14. Questions</a></li>
  </ol>
</nav>

## 1. The language and judgments of first-order logic {#first-order-language}

Before identifying a formula with a type, distinguish the **object language** (what can be said) from the **proof system** (what can be derived) and from a **model** (where a formula may be satisfied). First-order or _predicate_ logic supplies a grammar for statements about individuals. Its symbols do not themselves carry proofs.

{% capture fol_syntax %}
Fix a first-order signature with individual variables $x,y$, constants $c$, function symbols $f$ of specified arities, and predicate symbols $R$ of specified arities. **Terms** name possible individuals: $x$, $c$, and $f(t\_1,\ldots,t\_n)$ are terms. An atomic **formula** is $R(t\_1,\ldots,t\_n)$ (or $t=u$ when equality belongs to the language). From formulas $\varphi,\psi$ form $\bot$, $\varphi\to\psi$, $\varphi\land\psi$, $\varphi\lor\psi$, $\forall x\,\varphi$, and $\exists x\,\varphi$; $\neg\varphi$ abbreviates $\varphi\to\bot$. A term is **not** a formula: $f(c)$ denotes an individual, whereas $R(f(c))$ asserts something about one.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="1.1" title="First-order terms and formulas" content=fol_syntax %}

The binder in $\forall x\,\varphi$ or $\exists x\,\varphi$ scopes over $\varphi$ only. For example $\forall x\,(R(x)\to S(x,y))$ binds $x$ but leaves $y$ free. A **sentence** has no free variables. Substituting $t$ for free $x$ in $\varphi$ requires capture avoidance: in $\forall y\,R(x,y)$ one must rename the bound $y$ before replacing $x$ by a term containing $y$. Parentheses decide whether $\forall x$ governs an entire implication or only its antecedent.

{% capture fol_judgments %}
A proof judgment $\Delta\vdash_{\mathrm{IQC}}\varphi$ means that $\varphi$ has a derivation from formula assumptions $\Delta$ in **intuitionistic first-order logic** (IQC); a context can contain open formulas with free parameters. By contrast, $\mathcal M,s\models\varphi$ is **classical Tarski satisfaction** in a structure $\mathcal M$ under an assignment $s$ for free variables. A classical structure has a nonempty domain, interprets constants as elements, functions as functions, and $n$-ary predicates as relations. For example $\mathcal M,s\models R(x)$ iff $s(x)$ belongs to the interpretation of $R$; $\mathcal M,s\models\exists x\,R(x)$ iff some domain element makes $R(x)$ satisfied under the updated assignment. A sentence's satisfaction does not depend on $s$. Neither a well-formed formula nor its satisfaction in **one** structure gives a derivation in IQC. These are different judgments, not two spellings for “true.”
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="1.2" title="Derivability is not satisfaction" content=fol_judgments %}

This grammar quantifies over **individuals**, not over all predicates, types, or proofs. To compare it with a dependent type theory, one _chooses a translation_: an individual domain is represented by $A:\star$, a unary predicate by a family $P:\Pi x:A.\star$, and a proof of $P\,a$ by a term $q:P\,a$. Bare first-order syntax neither constructs that family nor supplies the higher-order quantification $\Pi X:\star.T(X)$ allowed in CC. The translation is a proof interpretation, not an identification of a Tarski-true formula with an inhabited type.

## 2. Proofs, assumptions, and natural deduction {#judgment}

The preceding [lambda-cube pages]({{ '/notes/lambda-cube/' | relative_url }}) treat types as classifications of terms. A second reading interprets a **type** as a proposition and a **term inhabiting it** as a proof. Under this reading, forming a type corresponds to forming a meaningful formula, typing a term corresponds to deriving it, and reducing the term corresponds to simplifying a proof. The correspondence does not identify a printed formula with an assertion that it is true.

{% capture judgment_definition %}
In a legal context $\Gamma=(x\_1:A\_1,\ldots,x\_n:A\_n)$, the judgment

$$
\Gamma\vdash t:A
$$

says there is a derivation assigning $A$ to $t$. Read propositionally, $x\_i:A\_i$ is a **named assumption**, $A$ is a proposed conclusion, and $t$ is a proof construction **from those assumptions**. A closed proof has $\varnothing\vdash t:A$. Merely deriving $\Gamma\vdash A:\star$ establishes that $A$ is a well-formed type/proposition, not that it has an inhabitant.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="2.1" title="The Curry–Howard judgment" content=judgment_definition %}

A proof of $A$ is **not** the same thing as $A$ having a chosen denotation or being true in an unmentioned model. For example, under $A:\star$ we can derive $A:\star$ but cannot infer a term of $A$ from that fact alone. Under $A:\star,a:A$, the variable rule gives $a:A$, a proof **relative to an assumption**. Closing an assumption requires a legitimate abstraction and its product-formation premise; simply deleting $a:A$ from the context would be invalid.

{% capture correspondence_definition %}
For the implicational fragment, the term rules match natural deduction:

| Logical reading                      | Term/type reading                                |
| ------------------------------------ | ------------------------------------------------ |
| assumption $A$                       | variable $x:A$                                   |
| implication introduction             | abstraction $\lambda x:A.t:A\to B$               |
| implication elimination              | application $f\,u:B$ from $f:A\to B$, $u:A$      |
| discharge an assumption              | bind its variable by lambda                      |
| substitute a derivation into a proof | capture-avoiding substitution and beta reduction |

This is a correspondence of **derivation structures**. It does not declare every intuitive proof, semantic consequence, or tactic script to be a checked term of this calculus.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="2.2" title="A proof tree has term structure" content=correspondence_definition %}

{% capture deduction_rules %}
Natural deduction works **from assumptions** and pairs an _introduction_ (how to construct evidence for a connective) with an _elimination_ (how to use it). A derivation of $B$ under a temporary $A$ licenses $A\to B$ after discharging precisely that assumption; applying $A\to B$ to a proof of $A$ returns $B$. For $A\land B$ construct both components and project either. For $A\lor B$ construct a tagged branch and, to eliminate, supply a derivation of the same conclusion under **each** branch. From $\bot$ derive any formula. For $\forall x\,P(x)$ prove $P(x)$ with $x$ arbitrary; instantiate at a term $t$ to obtain $P(t)$. For $\exists x\,P(x)$ give $t$ and a proof of $P(t)$; eliminate by reasoning from a **fresh** witness $x$ and $P(x)$ to a conclusion independent of $x$. The detailed type terms and side conditions appear below; these rules introduce neither excluded middle nor a classical contradiction-elimination rule.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="2.3" title="Introduction and elimination before encodings" content=deduction_rules %}

The page first records connectives that pure [Calculus of Constructions]({{ '/notes/lambda-cube/lambda-c/' | relative_url }}) can express with its $\Pi$ and impredicative encodings. It then **explicitly extends** the grammar with a _primitive_ dependent sum $\Sigma$ to study witness-carrying pairs. Bare CC has no primitive bottom, conjunction/product, disjunction/sum, or existential/dependent sum: each below is either an **exactly displayed encoding** with a limited eliminator or a **labeled extension** with new rules. The two presentations must not be silently conflated: an encoding and a new constructor may agree on certain beta computations while differing on eliminators and equality laws.

## 3. Why proof terms are constructive by default {#constructive}

The Brouwer–Heyting–Kolmogorov (BHK) reading asks **what evidence would establish a statement**, rather than assigning a Boolean truth value to each sentence. A proof of $A\to B$ transforms any proof of $A$ into one of $B$; $A\land B$ requires both proofs; $A\lor B$ requires a choice of branch and its proof. For $\forall x\,P(x)$ evidence supplies a proof at an arbitrary $x$; for $\exists x\,P(x)$ it provides a particular witness and evidence at that witness. There is no constructor of $\bot$. A proof of $\neg A$ is a transformation from a hypothetical proof of $A$ into absurdity. These are **proof explanations**; whether the evidence is stored or can be projected depends on the exact calculus and eliminator.

{% capture constructive_lemma %}
Given $a:A$, the construction $\lambda k:A\to\bot.k\,a$ proves $\neg\neg A$. Conversely, given $h:\neg\neg A$ alone, the intuitionistic introduction/elimination rules offer no general way to construct $a:A$: $h$ consumes a refutation of $A$, not a proof of $A$. If $A\lor\neg A$ is **assumed**, however, case analysis yields $A$ from $h$: the left branch returns $a:A$, while the right branch has $n:\neg A$ and obtains $h\,n:\bot$, then uses explosion. Thus a classical premise changes which conclusions are derivable; it is not a hidden computation in the constructive rules.
{% endcapture %}
{% include note-statement.liquid kind="Lemma" number="3.1" title="Why double-negation elimination needs more" content=constructive_lemma %}

Why _intuitionistic_ by default? Lambda abstraction, application, pairing, tagging, and case analysis implement exactly the evidence-building rules above. None of those operations decides an arbitrary proposition. A classical calculus may be given a different term assignment (for example with control operators), or one may postulate excluded middle; Curry–Howard is therefore **not inherently incapable of classical logic**. It is the **chosen pure constructive term rules**, with no classical axiom or control rule, that validate the intuitionistic reading. Classical Tarski truth of $A\lor\neg A$ in every two-valued structure is not an algorithm selecting an $A$ branch or a $\neg A$ branch.

{% capture countermodel %}
For a precise **propositional** nonderivability witness, take an intuitionistic Kripke frame with root $w$ and extension $v$, and force atomic $P$ at $v$ only. At $w$, $P$ is not forced; neither is $\neg P$, since $v$ forces $P$. Hence $w$ does not force $P\lor\neg P$. Yet $w$ forces $\neg\neg P$: no extension forces $\neg P$, while $w$ still does not force $P$. By soundness of intuitionistic propositional natural deduction for these models, neither the **general** excluded-middle schema nor the general $\neg\neg P\to P$ schema is derivable there. Individual decidable formulas may have proofs of their excluded middle. This model is evidence about that logic; it is **not by itself a semantic model of pure CC** or a proof about every CC encoding. The later CC formulas must be read with their actual formation and elimination rules; simply writing their types does not add their inhabitants.
{% endcapture %}
{% include note-statement.liquid kind="Lemma" number="3.2" title="A two-world countermodel, at its stated scope" content=countermodel %}

## 4. Implication and hypothetical reasoning {#implication}

A constructive proof of $A\Rightarrow B$ is a procedure that turns **any supplied proof of $A$** into a proof of $B$. The same behavior appears in a function type $A\to B$, provided $A,B$ are well-formed types and the result $B$ does not depend on the particular proof supplied. No truth table or choice of Boolean values is required for this introduction and elimination.

{% capture implication_rules %}
With $\Gamma\vdash A:\star$ and a fresh $x$, implication introduction and elimination are

$$
\frac{\Gamma,x:A\vdash t:B}
     {\Gamma\vdash\lambda x:A.t:A\to B}
\;(\Rightarrow I),
\qquad
\frac{\Gamma\vdash f:A\to B\quad\Gamma\vdash u:A}
     {\Gamma\vdash f\,u:B}
\;(\Rightarrow E).
$$

Here $A\to B$ abbreviates $\Pi x:A.B$ with $x\notin FV(B)$; product formation requires $\Gamma\vdash B:\star$. Beta contraction

$$
(\lambda x:A.t)\,u\to_{\beta}t[x:=u]
$$

computationally substitutes a proof of the assumption $A$ into the proof that used it.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="4.1" title="Introduction, elimination, and beta" content=implication_rules %}

For a concrete derivation, let $\Delta=(A:\star,B:\star,C:\star)$. Under $f:A\to B$, $g:B\to C$, and $a:A$, application first gives $f\,a:B$ and then $g\,(f\,a):C$. Discharging $a$, then $g$, then $f$ yields

$$
\Delta\vdash
\lambda f:A\to B.\lambda g:B\to C.\lambda a:A.
 g\,(f\,a)
:(A\to B)\to(B\to C)\to A\to C.
$$

The displayed term is a proof of **composition of implications**, not a closed proof of every particular $A$, $B$, or $C$. Those three type variables remain in $\Delta$; pure CC can abstract over them if a closed polymorphic theorem is desired, but that is an **additional derivation**, not something implicit in the displayed context.

{% capture cut_lemma %}
If $\Gamma,x:A\vdash t:B$ and $\Gamma\vdash u:A$, then capture-avoiding substitution gives $\Gamma\vdash t[x:=u]:B[x:=u]$. If later declarations depend on $x$, substitute in that remaining context as well. Thus the logical operation of replacing an assumption by a proof corresponds to **typed substitution**. This proof-theoretic aspect of beta reduction is stated without proof.
{% endcapture %}
{% include note-statement.liquid kind="Lemma" number="4.2" title="Substitution discharges a used premise" content=cut_lemma %}

## 5. Conjunction and products {#conjunction}

A constructive proof of $A\land B$ contains **both** a proof of $A$ and a proof of $B$. Its natural introduction rule builds a pair; its elimination rules project either component. The pure cube has no primitive cartesian-product symbol, so we distinguish an **illustrative primitive interface** from a **derived impredicative encoding**.

{% capture product_interface %}
In a separate extension that explicitly adds a primitive nondependent $A\times B:\star$, the rules are

$$
\frac{\Gamma\vdash a:A\quad\Gamma\vdash b:B}
     {\Gamma\vdash\langle a,b\rangle:A\times B}
\;(\land I),
$$

$$
\frac{\Gamma\vdash p:A\times B}
     {\Gamma\vdash\mathsf{fst}(p):A},
\qquad
\frac{\Gamma\vdash p:A\times B}
     {\Gamma\vdash\mathsf{snd}(p):B}.
$$

The expected computation rules are $\mathsf{fst}(\langle a,b\rangle)\to a$ and $\mathsf{snd}(\langle a,b\rangle)\to b$. These are **rules of that extension**, not beta rules for a primitive already present in pure CC.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="5.1" title="Primitive product as an explicitly added interface" content=product_interface %}

Pure CC instead has polymorphism over the sort $\star$. In a context $A:\star,B:\star$, consider the **Church product type**

$$
\mathsf{And}(A,B):=
\Pi R:\star.(A\to B\to R)\to R:\star.
$$

An encoded pair **receives a consumer** $k:A\to B\to R$ and supplies both components. The single $R$ is a result _type_, chosen separately at each use of the encoded pair. It is not a family of result types depending on the particular pair value.

{% capture church_product_definition %}
For $a:A$ and $b:B$, define the following **terms of pure CC**, with the subscripts only metalinguistic labels:

$$
\begin{aligned}
\mathsf{pair}_{A,B}(a,b)&:=
 \lambda R:\star.\lambda k:A\to B\to R.k\,a\,b
 :\mathsf{And}(A,B),\\
\mathsf{first}_{A,B}(p)&:=
 p\,A\,(\lambda a:A.\lambda b:B.a):A,\\
\mathsf{second}_{A,B}(p)&:=
 p\,B\,(\lambda a:A.\lambda b:B.b):B.
\end{aligned}
$$

For constructed inputs the first projection reduces as follows (and analogously for the second):

$$
\mathsf{first}_{A,B}(\mathsf{pair}_{A,B}(a,b))
\to_{\beta}^{*}a.
$$

The type of $k$ makes both applications kind- and type-correct; no primitive pair computation is invoked.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="5.2" title="A nondependent product encoded by Π" content=church_product_definition %}

The interpretation $\land\leftrightarrow\mathsf{And}$ is an **introduction/elimination pattern**, not an assertion that every possible model identifies the primitive $A\times B$ with this encoding on the nose. In particular, beta equations for freshly constructed pairs do not automatically supply a general eta principle $\langle\mathsf{first}(p),\mathsf{second}(p)\rangle=p$ for a variable $p$.

## 6. Disjunction and case analysis {#disjunction}

A proof of $A\lor B$ supplies **one tagged alternative**: either evidence for $A$ or evidence for $B$. Elimination must account for _both_ possibilities. A mere untagged value of $A$ or $B$ is not enough for a consumer to know which branch of a case analysis is justified.

{% capture sum_interface %}
If a primitive nondependent sum $A+B:\star$ is added in its **own illustrative extension**, its introductions and nondependent elimination are

$$
\frac{\Gamma\vdash a:A}{\Gamma\vdash\mathsf{inl}(a):A+B},
\qquad
\frac{\Gamma\vdash b:B}{\Gamma\vdash\mathsf{inr}(b):A+B},
$$

$$
\frac{\Gamma\vdash s:A+B\quad
      \Gamma\vdash f:A\to R\quad\Gamma\vdash g:B\to R}
     {\Gamma\vdash\mathsf{case}(s,f,g):R},
\quad\Gamma\vdash R:\star.
$$

The two beta rules are $\mathsf{case}(\mathsf{inl}(a),f,g)\to f\,a$ and $\mathsf{case}(\mathsf{inr}(b),f,g)\to g\,b$. The type $R$ is **fixed** across branches in this nondependent rule.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="6.1" title="Sum introduction and case elimination" content=sum_interface %}

The pure impredicative alternative uses

$$
\mathsf{Or}(A,B):=
\Pi R:\star.(A\to R)\to(B\to R)\to R:\star.
$$

For $a:A$ and $b:B$, define the two encoded introductions in display math:

$$
\begin{aligned}
\mathsf{left}(a)&:=\lambda R:\star.
 \lambda f:A\to R.\lambda g:B\to R.f\,a,\\
\mathsf{right}(b)&:=\lambda R:\star.
 \lambda f:A\to R.\lambda g:B\to R.g\,b.
\end{aligned}
$$

Each has type $\mathsf{Or}(A,B)$. A consumer is **ordinary application** $s\,R\,f\,g:R$. For example,

$$
\mathsf{left}(a)\,R\,f\,g
\to_{\beta}^{*}f\,a,
\qquad
\mathsf{right}(b)\,R\,f\,g
\to_{\beta}^{*}g\,b.
$$

{% capture church_sum_lemma %}
Given $s:\mathsf{Or}(A,B)$, $f:A\to R$, and $g:B\to R$, the term $s\,R\,f\,g$ has type $R$. On the two encoded introductions it satisfies the displayed branch beta equations. This is a **nondependent** eliminator into an arbitrary well-formed $R:\star$; it does not, from typing alone, give a case analysis whose result type depends on the particular $s$.
{% endcapture %}
{% include note-statement.liquid kind="Lemma" number="6.2" title="The encoded cases compute at their constructors" content=church_sum_lemma %}

Both presentations illustrate disjunction introduction and elimination, but they are **different formal contracts**. The first extends the grammar with tagged constructors and computation rules; the second defines terms using the already present product and beta. When a later claim needs a dependent case split or an eta law, we must say which contract actually supplies it.

## 7. Bottom, negation, and classical principles {#bottom}

Negation does not require a separate primitive once an **uninhabited target type** is specified: “not $A$” is a function that sends any assumed proof of $A$ to a contradiction. In pure CC the impredicative type $\Pi X:\star.X$ is a standard encoding of bottom; no closed inhabitant exists in the pure system (the consistency result from Part 6, stated without proof).

{% capture bottom_definition %}
Define in the **pure** calculus

$$
\bot:=\Pi X:\star.X,
\qquad
\neg A:=A\to\bot.
$$

From $u:\bot$ and any $B:\star$, application gives $u\,B:B$. Thus the closed polymorphic explosion term is

$$
\mathsf{explode}:=
\lambda B:\star.\lambda u:\bot.u\,B
:\Pi B:\star.(\bot\to B).
$$

$\neg A$ asserts a _method for contradiction from $A$_; it does not assert that a proof of $A$ has been found and then erased.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="7.1" title="Bottom, negation, and explosion" content=bottom_definition %}

Given $a:A$, one can always construct a term of $\neg\neg A$:

$$
\lambda a:A.\lambda k:A\to\bot.k\,a
:A\to((A\to\bot)\to\bot).
$$

The reverse implication $\neg\neg A\to A$ is **not** supplied as a rule of intuitionistic implication. Nor does case analysis on $A\lor\neg A$ follow from the syntax of $A$; obtaining a proof of the latter for every $A$ would be an additional **classical** principle, such as a declared axiom of excluded middle. We do not present such an axiom as a beta-derived program.

{% capture classical_boundary %}
With the encoded $\mathsf{Or}$, an excluded-middle **type** can be written

$$
\mathsf{EM}:=
\Pi A:\star.\mathsf{Or}(A,A\to\bot).
$$

Writing $\mathsf{EM}:\star$ shows it is well formed; it does **not** exhibit $e:\mathsf{EM}$. In fact, _if_ such an $e$ were given, one could derive the general double-negation eliminator: for $h:(A\to\bot)\to\bot$, analyze $e\,A$ at result type $A$, using the identity in the left branch and $\lambda n:A\to\bot.(h\,n)\,A$ in the right branch. Here $(h\,n)\,A:A$ instantiates the encoded bottom. Without $e$, this is only a **conditional** construction, not a pure-CC proof of excluded middle or DNE. The two-world countermodel above proves the corresponding intuitionistic propositional schemas nonderivable; its soundness claim does **not** by itself prove a meta-theorem about closed inhabitants of these impredicative CC encodings. Adding $e$ as an axiom changes the logical assumptions and calls for separate scrutiny of consistency and computational interpretation. This chapter's displayed constructive terms do not depend on $e$.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="7.2" title="A classical statement is not a theorem by notation" content=classical_boundary %}

## 8. Universal quantification and dependent functions {#universal}

Implication uses a **fixed** consequent $B$. Universal quantification lets the consequent depend on the particular argument. In the [lambda P]({{ '/notes/lambda-cube/lambda-p/' | relative_url }}) and pure CC judgments, a family must first be well formed: $A:\star$ and $P:\Pi x:A.\star$ make $P\,x:\star$ under $x:A$. Only then may we form $\Pi x:A.P\,x:\star$.

{% capture forall_definition %}
Given a legal $\Gamma$ with $\Gamma\vdash A:\star$ and $\Gamma,x:A\vdash P\,x:\star$, read

$$
\Pi x:A.P\,x
$$

as “for every $x:A$, $P\,x$.” Introduction and elimination are the dependent function rules

$$
\frac{\Gamma,x:A\vdash t:P\,x}
     {\Gamma\vdash\lambda x:A.t:\Pi x:A.P\,x},
\qquad
\frac{\Gamma\vdash h:\Pi x:A.P\,x\quad\Gamma\vdash a:A}
     {\Gamma\vdash h\,a:P\,a}.
$$

The second conclusion uses **substitution in the result type**, not merely an unchanged type $P\,x$ with an unbound variable.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="8.1" title="Universal quantification is dependent Π" content=forall_definition %}

The proof term from Part 5, $\lambda x:A.\lambda p:P\,x.p$, has type $\Pi x:A.(P\,x\to P\,x)$ under the legal family context. It supplies **an identity at the fiber selected by each $x$**. It does not prove $\Pi x:A.P\,x$: the latter would require an inhabitant of each $P\,x$, whereas the former assumes one $p:P\,x$ and returns that same $p$.

For **first-order** natural deduction, the corresponding $\forall$-introduction has an eigenvariable side condition: derive $P(x)$ with $x$ arbitrary and **not free in any undischarged assumption**; then conclude $\forall x\,P(x)$. Elimination substitutes a term $t$ free for $x$, yielding $P(t)$. For instance, under a fixed predicate $R$, assume $r:R(x)$ for arbitrary $x$, return $r:R(x)$, discharge $r$ to derive $R(x)\to R(x)$, then generalize $x$ to $\forall x\,(R(x)\to R(x))$. In the type reading the analogous construction is $\lambda x:A.\lambda r:P\,x.r$; the family $P$ remains a **parameter**, not a new predicate-quantifier of first-order logic.

Pure CC also permits $\Pi X:\star.T(X)$ when $T(X):\star$ is a type under $X:\star$, by the $(\square,\star)$ pair. This quantifies over **types**, as System F does; it is not the same logical domain as the preceding $x:A$. In particular the proposition/type distinction “quantification over proofs versus over types” cannot be read from the glyph $\Pi$ alone—the domain's **sort** must be inspected.

## 9. An explicit dependent-pair extension {#sigma-rules}

A function in $\Pi x:A.B(x)$ offers a result for **every** $x$. To record **one particular witness** $a:A$ together with a value at its fiber $B(a)$, we now define an **extension** $CC+\Sigma$. All earlier Church encodings and hypothetical product/sum interfaces remain separate; this section explicitly adds a **primitive** $\Sigma$, pair, and projections to the pure syntax. None is claimed to be a built-in construct of the earlier $\lambda C$ page.

{% capture sigma_formation %}
Add the type former $\Sigma x:A.B$ under the same dependency premise as a small dependent product:

$$
\frac{\Gamma\vdash A:\star\quad
      \Gamma,x:A\vdash B:\star}
     {\Gamma\vdash\Sigma x:A.B:\star}
\;(\Sigma\mathrm{-form}).
$$

The binder $x$ scopes over $B$ but not over $A$. With $x\notin FV(B)$, $\Sigma x:A.B$ is a **nondependent product-like** type. We keep it distinct from the _primitive_ $A\times B$ that was only hypothetically described in §5.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="9.1" title="Primitive Σ formation, explicitly outside bare CC" content=sigma_formation %}

{% capture sigma_intro %}
Add a primitive constructor $\mathsf{pair}(a,b)$ with the typing rule

$$
\frac{\Gamma\vdash a:A\qquad
      \Gamma\vdash b:B[x:=a]}
     {\Gamma\vdash\mathsf{pair}(a,b):\Sigma x:A.B}
\;(\Sigma\mathrm{-intro}).
$$

The second premise is **not** $b:B$ under a still-free $x$; its type has already been instantiated at the chosen witness $a$. A pair is data carrying _both_ components unless a later language explicitly imposes an erasure or irrelevance policy.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="9.2" title="An index and data in its fiber" content=sigma_intro %}

{% capture sigma_elim %}
For $\Gamma\vdash p:\Sigma x:A.B$, introduce dependent projections and their computation rules:

$$
\Gamma\vdash\mathsf{fst}(p):A,
\qquad
\Gamma\vdash\mathsf{snd}(p):
 B[x:=\mathsf{fst}(p)],
$$

$$
\mathsf{fst}(\mathsf{pair}(a,b))\to a,
\qquad
\mathsf{snd}(\mathsf{pair}(a,b))\to b.
$$

The second projection's type **mentions the first projection**. For a constructed pair it reduces from $B[\mathsf{fst}(\mathsf{pair}(a,b))]$ to $B[a]$, the type in the introduction premise. These are new projection beta rules **of $CC+\Sigma$**.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="9.3" title="Dependent projections and their beta equations" content=sigma_elim %}

For general dependent reasoning, projections may be supplemented with a **primitive dependent eliminator** $\mathsf{split}$. If $S:=\Sigma x:A.B$, $\Gamma,z:S\vdash C(z):\star$, $\Gamma,x:A,y:B\vdash d(x,y):C(\mathsf{pair}(x,y))$, and $\Gamma\vdash p:S$, then $\Gamma\vdash\mathsf{split}(C,d,p):C(p)$, with $\mathsf{split}(C,d,\mathsf{pair}(a,b))\to d(a,b)$. This is an explicitly **additional** rule, not a consequence of merely writing $\Sigma$ in bare CC. It has a _family of result types_ $C(z)$ instead of a fixed result type.

No theorem of §9 asserts that adding these constructors automatically preserves all the pure calculus's normalization or consistency properties. Those properties must be proved again for a **specified** extended reduction system. Locally, the displayed projection equations type-check after beta conversion of the relevant index.

## 10. A genuinely dependent pair derivation {#sigma-example}

The second component's dependence is not illustrated by $A\times B$ with a constant $B$. Use the actual legal context from [lambda P]({{ '/notes/lambda-cube/lambda-p/' | relative_url }}):

$$
\Gamma_0=(A:\star,
 P:\Pi x:A.\star).
$$

The declaration of $P$ is valid because $\Pi x:A.\star$ has sort $\square$ under $A:\star$. Under $\Gamma\_0,x:A$, application gives $P\,x:\star$. Thus, in the **explicit $CC+\Sigma$ extension**, the type

$$
S:=\Sigma x:A.P\,x:\star
$$

is formed. This is an indexed dependent sum: after choosing an $x:A$, the **type** of the second component is the fiber $P\,x$.

{% capture witness_lemma %}
Extend $\Gamma\_0$ by fresh $a:A$ and $q:P\,a$. Both extensions are legal, since $P\,a:\star$ follows from family application. The introduction rule derives

$$
\Gamma_0,a:A,q:P\,a
\vdash\mathsf{pair}(a,q):S.
$$

Projection returns the witness and evidence with different types:

$$
\begin{aligned}
\mathsf{fst}(\mathsf{pair}(a,q))&:A,\\
\mathsf{snd}(\mathsf{pair}(a,q))
&:P\,(\mathsf{fst}(\mathsf{pair}(a,q)))
=_{\beta}P\,a.
\end{aligned}
$$

The two projection steps reduce the terms to $a$ and $q$. The **type** of the second projection simultaneously reduces to $P\,a$, so its result retains the required index.
{% endcapture %}
{% include note-statement.liquid kind="Lemma" number="10.1" title="A witness with evidence at its own index" content=witness_lemma %}

The dependency remains observable on an **unknown pair**. In the legal context $\Gamma\_0,p:S$, we can derive $\mathsf{fst}(p):A$ and $\mathsf{snd}(p):P\,(\mathsf{fst}(p))$. We **cannot** conclude that $\mathsf{snd}(p):P\,a$ for an unrelated $a:A$: the rules have not identified $a$ with $\mathsf{fst}(p)$. This is the type-theoretic reason the two projections cannot be replaced by two unrelated functions $S\to A$ and $S\to P\,a$.

{% capture repack_lemma %}
A pair of projections can be used to construct another well-typed pair:

$$
\Gamma_0\vdash
\lambda p:S.\mathsf{pair}(
\mathsf{fst}(p),\mathsf{snd}(p))
:S\to S.
$$

The second argument is accepted because it has exactly the type $P\,(\mathsf{fst}(p))$ required by $\Sigma$-introduction with first argument $\mathsf{fst}(p)$. The rules **do not** by themselves give the eta equality $\mathsf{pair}(\mathsf{fst}(p),\mathsf{snd}(p))=p$ for an arbitrary variable $p$; the claim above is typing, not that additional equation.
{% endcapture %}
{% include note-statement.liquid kind="Lemma" number="10.2" title="Repacking demands the dependent second type" content=repack_lemma %}

If one prefers to call $S$ “there exists an $x:A$ with evidence for $P\,x$,” that is a **witness-carrying** interpretation of this _type_. It does not yet settle whether an application should retain the witness as data or treat the statement as a proof-irrelevant **proposition**. We make that distinction next.

## 11. Witnesses, existential proofs, and proof relevance {#existential}

Constructively, an existential introduction can display a witness $a:A$ and a derivation $q:P\,a$. Both the primitive $\Sigma x:A.P\,x$ above and a logical $\exists x:A.P\,x$ share this _introduction shape_. Their **elimination policies and ambient sorts** need not coincide. In particular, “proof of existence” does not always authorize a program to recover a witness as unrestricted data.

In **bare first-order logic**, if $R(c)$ is an assumption, existential introduction derives $\exists x\,R(x)$ using the term $c$. To use $\exists x\,R(x)$ to establish $Q$, reason under a fresh parameter $y$ and assumption $R(y)$ to derive $Q$, then discharge that temporary witness assumption. The parameter must occur in neither $Q$ nor the remaining open assumptions (and substitutions must be capture-avoiding): the existential premise did **not** name a globally chosen $c$. Here $Q$ is a first-order **formula**, not a data type; the separate data/`Prop` elimination policy below belongs to a richer type system, not to FOL syntax.

{% capture existential_rule %}
In a logic with a **separate proposition sort**, the existential introduction pattern is

$$
\frac{\Gamma\vdash a:A\quad\Gamma\vdash q:P\,a}
     {\Gamma\vdash\mathsf{existsIntro}(a,q):
       \exists x:A.P\,x}.
$$

A _proposition-valued_ elimination into $Q$ uses a proof of $\exists x:A.P\,x$ and a derivation of $Q$ from a fresh hypothetical witness $x:A$ and evidence $h:P\,x$:

$$
\frac{\Gamma\vdash e:\exists x:A.P\,x\quad
      \Gamma,x:A,h:P\,x\vdash d:Q}
     {\Gamma\vdash\mathsf{existsElim}(e,d):Q},
\quad Q\text{ a proposition independent of }x,h.
$$

This **logical interface** is stated separately; bare two-sort CC has no primitive $\exists$, no separate Lean-style `Prop`, and no built-in elimination restriction of this exact form.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="11.1" title="Propositional existential elimination is restricted" content=existential_rule %}

The $CC+\Sigma$ projections instead allow $\mathsf{fst}(p):A$ and $\mathsf{snd}(p):P\,(\mathsf{fst}(p))$ as **data and evidence** whenever $p:S$. A proof-irrelevant existential may permit unpacking its witness **inside a proof of another proposition** yet forbid defining an arbitrary data-valued function $\exists x:A.P\,x\to A$. These two eliminators cannot be equated merely because both introductions display an $a$ and a $q$.

A concrete modern comparison requires its own type system. In **Lean 4**, `Exists p : Prop` is a proposition; its proofs contain a witness and a proof of the predicate, but `Exists` generally eliminates only into `Prop`, so a program cannot in general extract an `α : Type` value from an existential proof. `Sigma β : Type` is a dependent **data** pair whose `.fst` is recoverable and whose `.snd` has type `β p.fst`. `Subtype p : Type` contains a recoverable `.val : α` together with `.property : p val` for a **Prop-valued** predicate; its proof component is computationally irrelevant. Lean also has a more general `PSigma`, but this comparison does not require it. These names denote Lean's inductive/structure definitions, **not** definitional equalities with the primitive $\Sigma$ we stipulated for $CC+\Sigma$.

{% capture distinction_corollary %}
The information carried at construction and the information permitted at elimination must be specified **separately**. A witness-plus-proof introduction alone does not establish a dependent projection into data. In Lean, `Exists : Prop`, `Subtype : Type`, and `Sigma : Type` differ in their second component's sort and in which information is recoverable. This is a **cross-system comparison**, not a theorem identifying their kernel rules with pure $\lambda C$.
{% endcapture %}
{% include note-statement.liquid kind="Corollary" number="11.2" title="Same introduction shape, different elimination" content=distinction_corollary %}

Proof relevance has an independent dimension. Pure CC's sort $\star$ does **not** assert that any two terms of the same type are definitionally equal or that every type's inhabitants are erased at runtime. Lean's `Prop` has **definitional proof irrelevance** and restricted elimination, while `Type u` supports computationally relevant data; its `Subtype` retains a value but erases its Prop proof when compiled. Neither Lean's `Prop` nor its hierarchy `Type u` is literally the cube's $\star$ or $\square$. Interpreting types as propositions is a mathematical reading, not an instruction to rewrite the pure PTS axiom to match a later proof assistant.

## 12. What an impredicative encoding eliminates {#church-encoding}

Could one avoid adding primitive $\Sigma$ by using only the impredicative $\Pi$ of pure CC? There is a natural **Church-style encoding** that permits a consumer to inspect a supplied witness and fiber element **at a fixed result type**. Its existence is not the same as full dependent-pair elimination.

{% capture church_sigma_definition %}
In the legal context $\Gamma\_0=(A:\star,P:\Pi x:A.\star)$, define the **pure CC type**

$$
\mathsf{EncSigma}(A,P):=
\Pi R:\star.
  \bigl(\Pi x:A.(P\,x\to R)\bigr)\to R.
$$

Given $a:A$ and $q:P\,a$, define

$$
\mathsf{pack}(a,q):=
\lambda R:\star.
\lambda k:\Pi x:A.(P\,x\to R).k\,a\,q
:\mathsf{EncSigma}(A,P).
$$

The consumer $k$ may use the witness and its evidence but must produce **the one fixed $R$** selected for this invocation. The encoding is an abbreviation using only pure $\Pi$, lambda, and application, not a new constructor or an inductive declaration.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="12.1" title="A Church-encoded existential-like type" content=church_sigma_definition %}

In particular, at result type $R=A$ we can define a first projection for the encoding:

$$
\mathsf{encFst}(p):=
 p\,A\,(\lambda x:A.\lambda h:P\,x.x):A,
\qquad
\mathsf{encFst}(\mathsf{pack}(a,q))
\to_{\beta}^{*}a.
$$

It is tempting to request the **dependent** second result $P\,(\mathsf{encFst}(p))$ by instantiating the encoded pair at that type. But then the consumer would have to possess the generally unavailable type

$$
\Pi x:A.
  (P\,x\to P\,(\mathsf{encFst}(p))).
$$

Given only $h:P\,x$, there is no beta conversion in the open context equating arbitrary $x$ with $\mathsf{encFst}(p)$. The candidate consumer $\lambda x:A.\lambda h:P\,x.h$ has result type **$P\,x$**, not $P\,(\mathsf{encFst}(p))$, and fails the required typing judgment. On a freshly constructed $\mathsf{pack}(a,q)$ the first component reduces to $a$, but that **constructor-specific beta calculation** does not supply a dependent eliminator for an arbitrary encoded value $p$.

{% capture elimination_limit %}
For $p:\mathsf{EncSigma}(A,P)$ and any fixed $R:\star$, applying $p$ to $R$ and to $k:\Pi x:A.(P\,x\to R)$ gives a term of $R$. That nondependent eliminator computes on $\mathsf{pack}(a,q)$ by beta. It does **not automatically provide** the general $CC+\Sigma$ projection

$$
\mathsf{snd}(p):P\,(\mathsf{fst}(p))
$$

or the dependent eliminator with motive $C(p)$. Recovering full dependent elimination for an encoding requires additional structure or principles; one cannot promote the constructor beta equations into the missing general rule by assertion.
{% endcapture %}
{% include note-statement.liquid kind="Theorem" number="12.2" title="Nondependent iteration is not dependent elimination" content=elimination_limit %}

This distinction is also visible for the Church encodings of conjunction and disjunction in §§5–6. Their consumers compute at **constructed** introductions, but beta conversion alone does not yield every eta or induction law one might expect of a separately specified inductive type. We have kept the pure encoding, the $CC+\Sigma$ extension, and Lean's inductive/structure definitions as three different objects of study.

## 13. Constructive interpretation and system boundaries {#boundaries}

The Curry–Howard reading is strongest when one specifies **the exact proof system** and the introduction, elimination, and conversion rules of each connective. A derivation $\Gamma\vdash t:A$ is a syntactic fact about that system. Calling $A$ “true in an intended interpretation” additionally needs a model and a soundness argument; calling an implementation reliable additionally needs a trustworthy parser, elaborator, kernel, and execution environment. None of those claims follows merely from the shape of the type.

{% capture scope_theorem %}
The **pure** $\lambda C$ of Part 6 has sorts $\star,\square$, sole axiom $\star:\square$, all four product-rule pairs, and full beta conversion. Its proof-free confluence, subject-reduction, and strong-normalization results apply to **legal expressions of that system**. The primitive $\Sigma$, primitive nondependent products and sums, proof-irrelevant `Prop`, inductive natural numbers and vectors, equality types, quotient types, universe hierarchies, and general recursion are **not** among those assumptions. This is a scope statement, not a theorem extending those metatheorems to every feature named here.
{% endcapture %}
{% include note-statement.liquid kind="Definition" number="13.1" title="Scope of the pure system's metatheorems" content=scope_theorem %}

Even an explicitly described extension deserves more than good intentions. For $CC+\Sigma$, the pair and projection reductions shown in §9 are locally compatible with their typing premises, but a full preservation and normalization theorem for the **extended** system would need its own proof. Likewise, adding excluded middle as an axiom is a logical assumption, not a beta reduction; adding a recursion equation is a change to computation, not a proof of normalization.

**What the series establishes.** The seven pages progress from untyped substitution and encodings to simple types, type polymorphism, type constructors, dependent products, their combination in pure CC, and finally this propositions-as-types reading with an explicitly added dependent pair. The displayed derivations are mathematical arguments at the level stated; labeled metatheorems without proofs are **not** newly formalized here. Nor does completing a reading path mean that every statement has been implemented in Lean, checked by a kernel, or published as a formal development.

## 14. Questions {#questions}

These questions are **deliberately unanswered**. Each tests whether a proposed logical correspondence preserves the exact formation, elimination, conversion, and interpretation boundaries stated above.

- When translating a natural-deduction proof with repeated assumptions into $\Gamma\vdash t:A$, how do variable names, weakening, and capture-avoiding substitution prevent a derivation from silently changing the hypothesis it uses?
- In a primitive product or sum extension, which computation rules are needed for elimination on a **constructed** value, and which additional principle would be needed to justify an eta equality for an **unknown** value? Does the Church encoding supply both?
- If $P:\Pi x:A.\star$, what distinguishes a proof of $\Pi x:A.P\,x$ from a proof of $\Pi x:A.(P\,x\to P\,x)$? Which premise is assumed, rather than proved, by the latter term?
- In $CC+\Sigma$, why is the type of $\mathsf{snd}(p)$ $P\,(\mathsf{fst}(p))$ rather than $P\,a$ for a convenient but unrelated $a:A$? What beta conversion permits the simpler type only when $p$ is a constructed pair?
- The encodings $\mathsf{EncSigma}(A,P)$ and $\Sigma x:A.P\,x$ both allow a witness and evidence to be supplied at introduction. Precisely which **dependent** motive fails to type-check for an arbitrary encoded value, and what extra principle might change that conclusion?
- How would a proof-irrelevant existential's elimination restriction alter the status of an apparent function $\exists x:A.P\,x\to A$? Why can `Subtype` retain a recoverable value even though its predicate proof is irrelevant?
- If one replaces the pure cube's $\star$ by Lean's `Prop` in an argument about proof relevance, which sort rules, elimination rules, and runtime assumptions must be reconsidered before the argument becomes valid?
- What distinguishes a checked derivation of $\mathsf{EM}:\star$ **as a well-formed type** from a checked term $e:\mathsf{EM}$, and what exactly changes when $e$ is postulated as a classical axiom?
- Which additional evidence would turn a source-backed mathematical exposition into a mechanically checked formalization, and which separate evidence would establish that a real proof assistant executed and verified the intended source rather than a different elaborated statement?
